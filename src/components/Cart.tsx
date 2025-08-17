import { ShoppingCart, X } from "lucide-react";
import { useTranslation } from 'react-i18next';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/store/useAppStore";
import { useToast } from "@/hooks/use-toast";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import CheckoutProcess from "@/components/CheckoutProcess";
import { formatB2BPrice, calculateTotalVat } from "@/lib/vat";
import { Product } from "@/components/Product";

export const Cart = () => {
  const { t } = useTranslation();
  const { cart, products, removeFromCart, updateCartQuantity, clearCart } = useAppStore();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  const cartItems = cart.map(cartItem => {
    const product = products.find(p => p.id === cartItem.productId);
    console.log('Mapping cart item:', { cartItem, foundProduct: product });
    return {
      ...cartItem,
      product
    };
  }).filter(item => item.product);
  
  console.log('Final cartItems:', cartItems);
  console.log('Raw cart from store:', cart);
  console.log('Products from store:', products);

  const totalAmount = cartItems.reduce((sum, item) => {
    return sum + (item.product!.price * item.quantity);
  }, 0);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  // Calculate VAT breakdown for the entire cart
  const cartTotals = calculateTotalVat(cartItems.map(item => ({
    price: item.product!.price,
    quantity: item.quantity
  })));

  const handleQuantityChange = (productId: number, newQuantity: number) => {
    updateCartQuantity(productId, newQuantity);
  };

  const handleRemove = (productId: number) => {
    removeFromCart(productId);
    toast({
      title: t('removedFromCart'),
      description: t('itemRemovedFromCart'),
    });
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    setShowCheckout(true);
  };

  const handleOrderComplete = () => {
    setIsOpen(false); // Cart schließen
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <ShoppingCart className="h-4 w-4" />
          {totalItems > 0 && (
            <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
              {totalItems}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            {t('cart')} ({totalItems} {t('items')})
          </SheetTitle>
        </SheetHeader>
        
        <div className="mt-6 space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{t('cartEmpty')}</p>
            </div>
          ) : (
            <>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {cartItems.map((item) => (
                  <Product
                    key={item.productId}
                    product={item.product!}
                    variant="compact"
                    showQuantityControls={true}
                    quantity={item.quantity}
                    onQuantityChange={handleQuantityChange}
                    onRemove={handleRemove}
                  />
                ))}
              </div>
              
              <div className="border-t pt-4 space-y-2">
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>{t('netAmount')}:</span>
                    <span>€{cartTotals.totalNet.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('vat')} (19%):</span>
                    <span>€{cartTotals.totalVat.toFixed(2)}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center border-t pt-2">
                  <span className="font-medium">{t('totalAmount')}:</span>
                  <span className="font-bold text-lg">€{totalAmount.toFixed(2)}</span>
                </div>
                
                <div className="space-y-2">
                  <Button 
                    onClick={handleCheckout}
                    className="w-full" 
                    size="lg"
                  >
                    {t('checkout')}
                  </Button>
                <Button 
                  variant="outline" 
                  onClick={clearCart}
                  className="w-full"
                >
                  {t('clearCart')}
                </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </SheetContent>
      
      <CheckoutProcess
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        onOrderComplete={handleOrderComplete}
        cartItems={cartItems}
        totalAmount={totalAmount}
        totalItems={totalItems}
      />
    </Sheet>
  );
};