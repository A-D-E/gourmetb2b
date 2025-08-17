import { Product as ProductType } from '@/types';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingCart, Heart, Trash2, Plus, Minus } from "lucide-react";
import { useTranslation } from 'react-i18next';
import { formatB2BPrice } from "@/lib/vat";
import { cn } from "@/lib/utils";

interface ProductProps {
  product: ProductType;
  variant?: 'card' | 'list' | 'compact';
  showActions?: boolean;
  showQuantityControls?: boolean;
  quantity?: number;
  onAddToCart?: (productId: number, quantity?: number) => void;
  onAddToWishlist?: (productId: number) => void;
  onRemove?: (productId: number) => void;
  onQuantityChange?: (productId: number, quantity: number) => void;
  className?: string;
}

export function Product({
  product,
  variant = 'card',
  showActions = true,
  showQuantityControls = false,
  quantity = 1,
  onAddToCart,
  onAddToWishlist,
  onRemove,
  onQuantityChange,
  className
}: ProductProps) {
  const { t } = useTranslation();

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    target.src = '/placeholder.png';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'low':
        return 'bg-yellow-100 text-yellow-800';
      case 'out':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Compact variant for Cart
  if (variant === 'compact') {
    return (
      <Card className={cn("p-4", className)}>
        <div className="flex items-start gap-4">
          <img 
            src={product.image || '/placeholder.png'} 
            alt={product.name}
            className="w-16 h-16 object-cover rounded"
            onError={handleImageError}
          />
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm">{product.name}</h4>
            <p className="text-xs text-muted-foreground mb-2">{product.category}</p>
            
            <div className="flex items-center justify-between">
              {showQuantityControls && onQuantityChange && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onQuantityChange(product.id, quantity - 1)}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-8 text-center text-sm">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onQuantityChange(product.id, quantity + 1)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              )}
              
              <div className="text-right">
                <div className="font-medium text-sm">
                  {formatB2BPrice(product.price * quantity).main}
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatB2BPrice(product.price * quantity).sub}
                </div>
                {onRemove && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove(product.id)}
                    className="h-6 px-2 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  // List variant for Products page and Wishlist
  if (variant === 'list') {
    return (
      <Card className={cn("overflow-hidden hover:shadow-lg transition-shadow", className)}>
        <div className="aspect-square overflow-hidden relative">
          <img
            src={product.image || '/placeholder.png'}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={handleImageError}
          />
          {onRemove && (
            <button
              onClick={() => onRemove(product.id)}
              className="absolute top-2 right-2 p-2 bg-white/80 hover:bg-white rounded-full shadow-md transition-colors"
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </button>
          )}
          {onAddToWishlist && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 bg-white/80 hover:bg-white rounded-full"
              onClick={() => onAddToWishlist(product.id)}
            >
              <Heart className="h-4 w-4" />
            </Button>
          )}
        </div>
        
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg line-clamp-2 mb-1">
                {product.name}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {product.category}
              </p>
            </div>
            <Badge variant="outline" className={cn("ml-2", getStatusColor(product.status))}>
              {product.status}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-2 mb-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t("sku")}</span>
              <span className="font-medium">{product.sku}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t("stock")}</span>
              <span className="font-medium">{product.stock} {product.unit}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-sm">{t("price")}</span>
              <div className="text-right">
                <div className="font-semibold">{formatB2BPrice(product.price).main}</div>
                <div className="text-xs text-muted-foreground">{formatB2BPrice(product.price).sub}</div>
              </div>
            </div>
          </div>

          {showActions && (
            <div className="flex gap-2">
              {onAddToCart && (
                <Button 
                  className="flex-1"
                  onClick={() => onAddToCart(product.id, 1)}
                  disabled={product.status === 'out'}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  {product.status === 'out' ? t("notAvailable") : t("addToCart")}
                </Button>
              )}
              {onRemove && (
                <Button 
                  variant="outline"
                  size="icon"
                  onClick={() => onRemove(product.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">{t("remove")}</span>
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // Default card variant (for landing page ProductCard style)
  return (
    <Card className={cn("group overflow-hidden border-0 shadow-card hover:shadow-warm transition-all duration-300 hover:-translate-y-1 bg-card", className)}>
      <div className="relative overflow-hidden">
        <img
          src={product.image || '/placeholder.png'}
          alt={product.name}
          className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
          onError={handleImageError}
        />
        
        {onAddToWishlist && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-3 right-3 bg-white/80 hover:bg-white hover:text-primary transition-colors"
            onClick={() => onAddToWishlist(product.id)}
          >
            <Heart className="h-4 w-4" />
          </Button>
        )}

        {showActions && onAddToCart && (
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <Button 
              variant="hero" 
              size="lg" 
              className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300"
              onClick={() => onAddToCart(product.id, 1)}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              {t('quickAdd')}
            </Button>
          </div>
        )}
      </div>

      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="outline" className="text-xs">
            {product.category}
          </Badge>
          <div className="text-xs text-muted-foreground">
            {t('stock')}: {product.stock}
          </div>
        </div>

        <h3 className="font-semibold text-lg mb-2 text-foreground group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
          {product.description}
        </p>

        <div className="space-y-1">
          <div className="text-xl font-bold text-primary">
            {formatB2BPrice(product.price).main}
          </div>
          <div className="text-xs text-muted-foreground">
            {formatB2BPrice(product.price).sub}
          </div>
        </div>
      </CardContent>

      {showActions && onAddToCart && (
        <div className="px-4 pb-4">
          <Button variant="gourmet" className="w-full" size="lg" onClick={() => onAddToCart(product.id, 1)}>
            <ShoppingCart className="h-4 w-4 mr-2" />
            {t('addToCart')}
          </Button>
        </div>
      )}
    </Card>
  );
}