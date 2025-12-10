import { useState, useEffect } from 'react';
import { Product, IngredientIssue } from '@/types/product';
import { supabaseStorage } from '@/lib/supabaseStorage';
import { analyzeIngredients } from '@/lib/gemini';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function Analysis() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [issues, setIssues] = useState<IngredientIssue[]>([]);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    const loadProducts = async () => {
      const loadedProducts = await supabaseStorage.getProducts();
      setProducts(loadedProducts);
    };
    loadProducts();
  }, []);

  const handleAnalyze = async () => {
    const product = products.find((p) => p.id === selectedProduct);
    if (!product || product.ingredients.length === 0) {
      return;
    }

    setAnalyzing(true);
    try {
      const detectedIssues = await analyzeIngredients(product.ingredients);
      setIssues(detectedIssues);
    } catch (error) {
      console.error('Analysis error:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-500 hover:bg-red-600';
      case 'medium':
        return 'bg-orange-500 hover:bg-orange-600';
      case 'low':
        return 'bg-yellow-500 hover:bg-yellow-600';
      default:
        return 'bg-gray-500 hover:bg-gray-600';
    }
  };

  const selectedProductData = products.find((p) => p.id === selectedProduct);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Ingredient Analysis</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Select Product to Analyze</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Select value={selectedProduct} onValueChange={setSelectedProduct}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Choose a product..." />
              </SelectTrigger>
              <SelectContent>
                {products.map((product) => (
                  <SelectItem key={product.id} value={product.id}>
                    {product.name} - {product.brand}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={handleAnalyze}
              disabled={!selectedProduct || analyzing}
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Analyze'
              )}
            </Button>
          </div>

          {selectedProductData && selectedProductData.ingredients.length > 0 && (
            <div className="p-4 bg-secondary rounded-lg">
              <p className="font-medium mb-2">Ingredients:</p>
              <p className="text-sm text-muted-foreground">
                {selectedProductData.ingredients.join(', ')}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {issues.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Analysis Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {issues.map((issue, idx) => (
              <Alert key={idx} className="border-l-4" style={{ borderLeftColor: issue.severity === 'high' ? '#ef4444' : issue.severity === 'medium' ? '#f97316' : '#eab308' }}>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium">{issue.ingredient}</p>
                      <p className="text-sm text-muted-foreground">{issue.concern}</p>
                    </div>
                    <Badge className={`${getSeverityColor(issue.severity)} text-white ml-2`}>
                      {issue.severity}
                    </Badge>
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}

      {selectedProduct && issues.length === 0 && !analyzing && (
        <Alert>
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <AlertDescription>
            No significant concerns detected with this product's ingredients.
          </AlertDescription>
        </Alert>
      )}

      {!selectedProduct && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            Select a product to analyze its ingredients using AI
          </p>
        </div>
      )}
    </div>
  );
}
