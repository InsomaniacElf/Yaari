import { Product } from '@/types/product';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getExpiryStatus, formatDate } from '@/lib/dateUtils';
import { Edit, Trash2, Calendar, AlertCircle, RefreshCw, Star, ShoppingCart } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
  onRefill?: (id: string) => void;
  onMoveToInventory?: (id: string) => void;
  isWishlist?: boolean;
}

export function ProductCard({ product, onEdit, onDelete, onRefill, onMoveToInventory, isWishlist = false }: ProductCardProps) {
  const { status, daysLeft } = getExpiryStatus(product.expiry_date, product.open_date, product.pao);
  
  const getStatusBadge = () => {
    if (status === 'expired') {
      return (
        <Badge variant="destructive" className="flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          Expired {Math.abs(daysLeft)}d ago
        </Badge>
      );
    }
    if (status === 'expiring-soon') {
      return (
        <Badge variant="secondary" className="flex items-center gap-1 bg-warning/20 text-warning-foreground border-warning">
          <AlertCircle className="h-3 w-3" />
          {daysLeft} days left
        </Badge>
      );
    }
    return <Badge variant="secondary">{daysLeft} days</Badge>;
  };
  
  return (
    <Card className={`hover:shadow-lg transition-shadow ${
      status === 'expired' || status === 'expiring-soon' ? 'border-l-4' : ''
    } ${status === 'expired' ? 'border-l-destructive' : status === 'expiring-soon' ? 'border-l-warning' : ''}`}>
      <CardHeader className="pb-2 sm:pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base sm:text-lg truncate">{product.name}</CardTitle>
            <p className="text-xs sm:text-sm text-muted-foreground truncate">{product.brand}</p>
          </div>
          <div className="flex space-x-1 flex-shrink-0">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onEdit(product)}
              className="h-8 w-8"
            >
              <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onDelete(product.id)}
              className="h-8 w-8"
            >
              <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 sm:space-y-3">
        {product.image_url && (
          <img 
            src={product.image_url}
            alt={product.name}
            className="w-full h-32 sm:h-40 object-cover rounded-lg"
          />
        )}
        
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="outline" className="text-xs">{product.category}</Badge>
          {getStatusBadge()}
        </div>
        
        {product.rating && (
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i}
                className={`h-3 w-3 sm:h-4 sm:w-4 ${i < product.rating! ? 'fill-yellow-400 text-yellow-400' : 'text-muted'}`}
              />
            ))}
          </div>
        )}
        
        <div className="space-y-1 text-xs sm:text-sm">
          <div className="flex items-center text-muted-foreground">
            <Calendar className="h-3 w-3 mr-2 flex-shrink-0" />
            <span className="truncate">Expires: {formatDate(product.expiry_date)}</span>
          </div>
          
          {product.open_date && (
            <div className="flex items-center text-muted-foreground">
              <Calendar className="h-3 w-3 mr-2 flex-shrink-0" />
              <span className="truncate">Opened: {formatDate(product.open_date)}</span>
            </div>
          )}
        </div>

        {onRefill && !isWishlist && (status === 'expired' || status === 'expiring-soon') && (
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full"
            onClick={() => onRefill(product.id)}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Mark as Refilled
          </Button>
        )}

        {onMoveToInventory && isWishlist && (
          <Button 
            variant="default" 
            size="sm" 
            className="w-full"
            onClick={() => onMoveToInventory(product.id)}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Move to Inventory
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
