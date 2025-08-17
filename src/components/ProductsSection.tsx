import { ProductCard } from "@/components/ProductCard";
import { useAppStore } from "@/store/useAppStore";
import { useTranslation } from 'react-i18next';

export const ProductsSection = () => {
  const { t } = useTranslation();
  const { products } = useAppStore();
  
  // Convert products from store to ProductCard format
  const displayProducts = products.slice(0, 6).map(product => ({
    id: product.id.toString(),
    name: product.name,
    description: product.description,
    price: product.price,
    originalPrice: product.price > 50 ? product.price * 1.1 : undefined, // Add sale price for expensive items
    image: product.image || "/placeholder.png",
    category: product.category,
    rating: 4.5 + Math.random() * 0.5, // Random rating between 4.5-5
    reviews: Math.floor(50 + Math.random() * 150), // Random reviews between 50-200
    isNew: Math.random() > 0.7, // 30% chance of being new
    isOnSale: product.price > 50 && Math.random() > 0.5, // 50% chance of sale for expensive items
    inStock: product.stock > 0,
  }));
  
  return (
    <section id="products" className="py-20 bg-gradient-warm">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-4">
            <img 
              src="/lovable-uploads/a941ebd3-c09c-4711-80ce-8fe7ba39bc16.png" 
              alt="Divider" 
              className="h-8 opacity-60"
            />
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            {t('ourPremiumSelection')}
          </h2>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {t('premiumSelectionDesc')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayProducts.length > 0 ? (
            displayProducts.map((product) => (
              <ProductCard key={product.id} {...product} />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-lg text-muted-foreground">{t('noProductsAvailable')}</p>
            </div>
          )}
        </div>

        <div className="text-center mt-12">
          <p className="text-lg text-muted-foreground mb-6">
            {t('needSomethingSpecific')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors shadow-warm">
              {t('viewFullCatalog')}
            </button>
            <button className="px-8 py-3 border border-primary text-primary rounded-lg font-semibold hover:bg-primary hover:text-primary-foreground transition-colors">
              {t('contactForCustomOrders')}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};