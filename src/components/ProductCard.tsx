import { ShoppingCart, Heart, Star } from "lucide-react";
import { useTranslation } from 'react-i18next';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/store/useAppStore";
import { useToast } from "@/hooks/use-toast";
import { formatB2BPrice } from "@/lib/vat";

interface ProductCardLocalProps {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  rating: number;
  reviews: number;
  isNew?: boolean;
  isOnSale?: boolean;
}

export const ProductCard = ({
  id,
  name,
  description,
  price,
  originalPrice,
  image,
  category,
  rating,
  reviews,
  isNew,
  isOnSale,
}: ProductCardLocalProps) => {
  const { t } = useTranslation();
  const { addToCart, addToWishlist } = useAppStore();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addToCart(parseInt(id), 1);
    toast({
      title: t('addedToCart'),
      description: `${name} ${t('productAddedToCart')}`,
    });
  };

  const handleAddToWishlist = () => {
    addToWishlist(parseInt(id));
    toast({
      title: t('addedToWishlist'),
      description: `${name} ${t('productAddedToWishlist')}`,
    });
  };
  return (
    <Card className="group overflow-hidden border-0 shadow-card hover:shadow-warm transition-all duration-300 hover:-translate-y-1 bg-card">
      <div className="relative overflow-hidden">
        <img
          src={image}
          alt={name}
          className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = '/placeholder.png';
          }}
        />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {isNew && <Badge variant="default" className="bg-olive text-white">{t('new')}</Badge>}
          {isOnSale && <Badge variant="destructive">{t('sale')}</Badge>}
        </div>

        {/* Wishlist Button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 bg-white/80 hover:bg-white hover:text-primary transition-colors"
          onClick={handleAddToWishlist}
        >
          <Heart className="h-4 w-4" />
        </Button>

        {/* Quick Add Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <Button 
            variant="hero" 
            size="lg" 
            className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {t('quickAdd')}
          </Button>
        </div>
      </div>

      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="outline" className="text-xs">
            {category}
          </Badge>
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs text-muted-foreground">
              {rating} ({reviews})
            </span>
          </div>
        </div>

        <h3 className="font-semibold text-lg mb-2 text-foreground group-hover:text-primary transition-colors">
          {name}
        </h3>
        
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
          {description}
        </p>

        <div className="space-y-1">
          <div className="text-xl font-bold text-primary">
            {formatB2BPrice(price).main}
          </div>
          <div className="text-xs text-muted-foreground">
            {formatB2BPrice(price).sub}
          </div>
          {originalPrice && (
            <div className="text-sm text-muted-foreground line-through">
              {formatB2BPrice(originalPrice).main}
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button variant="gourmet" className="w-full" size="lg" onClick={handleAddToCart}>
          <ShoppingCart className="h-4 w-4 mr-2" />
          {t('addToCart')}
        </Button>
      </CardFooter>
    </Card>
  );
};