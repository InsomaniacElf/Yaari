import { useState, useEffect } from 'react';
import { Product } from '@/types/product';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { BarcodeScanner } from '@/components/BarcodeScanner';
import { OCRScanner } from '@/components/OCRScanner';
import { lookupProduct } from '@/lib/productLookup';
import { searchProductIngredients } from '@/lib/geminiSearch';
import { supabaseStorage } from '@/lib/supabaseStorage';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

interface ProductDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (product: Omit<Product, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => void;
  product?: Product | null;
  isWishlist?: boolean;
}

const categories = [
  'Cleanser',
  'Toner',
  'Serum',
  'Moisturizer',
  'Sunscreen',
  'Exfoliant',
  'Mask',
  'Eye Cream',
  'Treatment',
  'Other'
];

export function ProductDialog({ open, onClose, onSave, product, isWishlist = false }: ProductDialogProps) {
  const { toast } = useToast();
  const [isLoadingBarcode, setIsLoadingBarcode] = useState(false);
  const [scannedBarcode, setScannedBarcode] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: 'Serum',
    purchase_date: new Date().toISOString().split('T')[0],
    expiry_date: '',
    ingredients: '',
    open_date: '',
    pao: '',
    notes: '',
    image_url: '',
    rating: '',
  });

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        brand: product.brand,
        category: product.category,
        purchase_date: product.purchase_date,
        expiry_date: product.expiry_date,
        ingredients: product.ingredients.join(', '),
        open_date: product.open_date || '',
        pao: product.pao?.toString() || '',
        notes: product.notes || '',
        image_url: product.image_url || '',
        rating: product.rating?.toString() || '',
      });
    } else {
      setFormData({
        name: '',
        brand: '',
        category: 'Serum',
        purchase_date: new Date().toISOString().split('T')[0],
        expiry_date: '',
        ingredients: '',
        open_date: '',
        pao: '',
        notes: '',
        image_url: '',
        rating: '',
      });
    }
  }, [product, open]);

  const handleBarcodeDetected = async (barcode: string) => {
    setIsLoadingBarcode(true);
    setScannedBarcode(barcode);
    toast({ title: `Scanning barcode: ${barcode}...` });
    
    try {
      // Check if already in user's inventory
      const existingUserProduct = await supabaseStorage.getProductByBarcode(barcode);
      if (existingUserProduct) {
        toast({ 
          title: 'Already in your inventory!', 
          description: `${existingUserProduct.name}`,
        });
        setFormData({
          name: existingUserProduct.name,
          brand: existingUserProduct.brand,
          category: existingUserProduct.category,
          purchase_date: new Date().toISOString().split('T')[0],
          expiry_date: '',
          ingredients: existingUserProduct.ingredients.join(', '),
          open_date: '',
          pao: existingUserProduct.pao?.toString() || '',
          notes: existingUserProduct.notes || '',
          image_url: existingUserProduct.image_url || '',
          rating: existingUserProduct.rating?.toString() || '',
        });
        setIsLoadingBarcode(false);
        return;
      }

      // Use unified product lookup (checks catalogue, then APIs)
      toast({ title: 'Looking up product...' });
      const productInfo = await lookupProduct(barcode);
      
      if (productInfo.source !== 'not_found') {
        const needsIngredients = !productInfo.ingredients?.length;
        
        // If we have name but no ingredients, try Gemini search
        if (needsIngredients && productInfo.name) {
          toast({ title: 'Searching for ingredients...' });
          const searchResult = await searchProductIngredients(productInfo.name, productInfo.brand || '');
          if (searchResult.ingredients && searchResult.ingredients !== 'No ingredients found') {
            productInfo.ingredients = searchResult.ingredients.split(',').map(i => i.trim());
            if (searchResult.sources?.length) {
              productInfo.description = `Sources: ${searchResult.sources.join(', ')}`;
            }
          }
        }

        setFormData({
          name: productInfo.name,
          brand: productInfo.brand || '',
          category: mapCategory(productInfo.category || ''),
          purchase_date: new Date().toISOString().split('T')[0],
          expiry_date: '',
          ingredients: productInfo.ingredients?.join(', ') || 'Please add ingredients or use OCR scanner',
          open_date: '',
          pao: productInfo.pao?.toString() || '',
          notes: productInfo.description || '',
          image_url: productInfo.image_url || '',
          rating: '',
        });
        
        const sourceMsg = productInfo.source === 'catalogue' 
          ? 'Found in product catalogue!' 
          : `Found via ${productInfo.source}`;
        
        toast({ 
          title: sourceMsg, 
          description: productInfo.name,
        });
      } else {
        toast({ 
          title: 'Product not found', 
          description: 'Please enter details manually.',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Barcode lookup error:', error);
      toast({ 
        title: 'Lookup failed', 
        description: 'Please enter details manually.',
        variant: 'destructive'
      });
    } finally {
      setIsLoadingBarcode(false);
    }
  };

  const handleOCRDetected = (ingredients: string) => {
    setFormData({ ...formData, ingredients });
  };

  const mapCategory = (apiCategory: string): string => {
    if (!apiCategory) return 'Other';
    const lower = apiCategory.toLowerCase();
    if (lower.includes('cleanser') || lower.includes('wash')) return 'Cleanser';
    if (lower.includes('toner')) return 'Toner';
    if (lower.includes('serum')) return 'Serum';
    if (lower.includes('moisturizer') || lower.includes('cream')) return 'Moisturizer';
    if (lower.includes('sunscreen') || lower.includes('spf')) return 'Sunscreen';
    if (lower.includes('exfoliant') || lower.includes('scrub')) return 'Exfoliant';
    if (lower.includes('mask')) return 'Mask';
    if (lower.includes('eye')) return 'Eye Cream';
    if (lower.includes('treatment')) return 'Treatment';
    return 'Other';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const productData: Omit<Product, 'id' | 'user_id' | 'created_at' | 'updated_at'> = {
      name: formData.name,
      brand: formData.brand,
      category: formData.category,
      purchase_date: formData.purchase_date,
      expiry_date: formData.expiry_date,
      ingredients: formData.ingredients.split(',').map(i => i.trim()).filter(Boolean),
      open_date: formData.open_date || undefined,
      pao: formData.pao ? parseInt(formData.pao) : undefined,
      notes: formData.notes || undefined,
      image_url: formData.image_url || undefined,
      rating: formData.rating ? parseInt(formData.rating) : undefined,
      refill_count: product?.refill_count || 0,
      is_archived: product?.is_archived || false,
      is_wishlist: isWishlist,
      barcode: scannedBarcode || product?.barcode || undefined,
    };
    
    onSave(productData);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto w-[95vw] sm:w-full">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">{product ? 'Edit Product' : 'Add New Product'}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          {!product && (
            <>
              <div>
                <h3 className="text-sm font-medium mb-2">Scan Barcode</h3>
                <BarcodeScanner onScan={handleBarcodeDetected} />
              </div>
              
              <Separator />
            </>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                disabled={isLoadingBarcode}
              />
            </div>
            
            <div>
              <Label htmlFor="brand">Brand *</Label>
              <Input
                id="brand"
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                required
                disabled={isLoadingBarcode}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
                disabled={isLoadingBarcode}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="rating">Rating (1-5)</Label>
              <Input
                id="rating"
                type="number"
                min="1"
                max="5"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                disabled={isLoadingBarcode}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <Label htmlFor="purchase_date">Purchase Date *</Label>
              <Input
                id="purchase_date"
                type="date"
                value={formData.purchase_date}
                onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
                required
                disabled={isLoadingBarcode}
              />
            </div>
            
            <div>
              <Label htmlFor="expiry_date">Expiry Date *</Label>
              <Input
                id="expiry_date"
                type="date"
                value={formData.expiry_date}
                onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                required
                disabled={isLoadingBarcode}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <Label htmlFor="open_date">Open Date (optional)</Label>
              <Input
                id="open_date"
                type="date"
                value={formData.open_date}
                onChange={(e) => setFormData({ ...formData, open_date: e.target.value })}
                disabled={isLoadingBarcode}
              />
            </div>
            
            <div>
              <Label htmlFor="pao">PAO - Period After Opening (months)</Label>
              <Input
                id="pao"
                type="number"
                placeholder="e.g., 12"
                value={formData.pao}
                onChange={(e) => setFormData({ ...formData, pao: e.target.value })}
                disabled={isLoadingBarcode}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ingredients">Ingredients (comma-separated)</Label>
            
            {!product && (
              <OCRScanner onIngredientsDetected={handleOCRDetected} />
            )}
            
            <Textarea
              id="ingredients"
              placeholder="e.g., Water, Glycerin, Hyaluronic Acid"
              value={formData.ingredients}
              onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
              rows={3}
              disabled={isLoadingBarcode}
            />
          </div>

          <div>
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any notes about this product..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              disabled={isLoadingBarcode}
            />
          </div>

          <div>
            <Label htmlFor="image_url">Product Image URL (optional)</Label>
            <Input
              id="image_url"
              type="url"
              placeholder="https://..."
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              disabled={isLoadingBarcode}
            />
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button type="submit" disabled={isLoadingBarcode} className="w-full sm:w-auto">
              {product ? 'Update Product' : 'Add Product'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
