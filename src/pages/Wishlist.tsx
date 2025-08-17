import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppSidebar } from '@/components/AppSidebar';
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAppStore } from '@/store/useAppStore';
import { useToast } from "@/hooks/use-toast";
import { Product } from "@/components/Product";
import { Product as ProductType } from '@/types';
import { 
  Heart, 
  Search,
  Filter,
  Package,
  Plus,
  ShoppingCart
} from "lucide-react";

export default function Wishlist() {
  const { t } = useTranslation();
  const { wishlist, products, removeFromWishlist, addToCart } = useAppStore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(t("allCategories"));

  // Get full product details for wishlist items
  const wishlistProducts = wishlist.map(wishlistItem => {
    const product = products.find(p => p.id === wishlistItem.productId);
    return product ? { ...product, dateAdded: wishlistItem.dateAdded } : null;
  }).filter(Boolean);

  const filteredWishlist = wishlistProducts.filter(product => {
    if (!product) return false;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === t("allCategories") || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categories = [t("allCategories"), "Schinken", "Wurst", "Olivenöl", "Käse", "Wein"];

  const handleAddToCart = (product: ProductType & { dateAdded: string }) => {
    addToCart(product.id, 1);
    toast({
      title: t("addedToCart"),
      description: `${product.name} ${t("productAddedToCart")}`,
    });
    // Optional: Remove from wishlist after adding to cart
    // removeFromWishlist(product.id);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        
        <div className="flex-1">
          <header className="h-12 flex items-center border-b bg-background">
            <SidebarTrigger className="ml-4" />
            <div className="ml-4">
              <h1 className="text-lg font-semibold">{t("wishlist")}</h1>
            </div>
          </header>

          <main className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  {t("myWishlist")}
                </h1>
                <p className="text-muted-foreground">
                  {t("productsOnWishlist", { count: wishlistProducts.length })}
                </p>
              </div>
              
              <div className="flex items-center gap-2 mt-4 md:mt-0">
                <Button variant="outline">
                  <Package className="h-4 w-4 mr-2" />
                  {t("addAllToCart")}
                </Button>
              </div>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder={t("searchWishlist")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Wishlist Items */}
            {filteredWishlist.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredWishlist.map(product => (
                  <Product
                    key={product.id}
                    product={product}
                    variant="list"
                    showActions={true}
                    onAddToCart={(productId) => handleAddToCart(product)}
                    onRemove={removeFromWishlist}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground text-lg mb-2">
                  {wishlistProducts.length === 0 ? t("yourWishlistIsEmpty") : t("noProductsFoundWishlist")}
                </p>
                <p className="text-sm text-muted-foreground mb-6">
                  {wishlistProducts.length === 0 
                    ? t("addProductsToWishlist")
                    : t("tryDifferentSearch")
                  }
                </p>
                <Button variant="outline" asChild>
                  <a href="/dashboard/products">
                    <Plus className="h-4 w-4 mr-2" />
                    {t("browseProducts")}
                  </a>
                </Button>
              </div>
            )}

            {/* Wishlist Actions */}
            {filteredWishlist.length > 0 && (
              <div className="mt-8">
                <Card>
                  <CardHeader>
                    <CardTitle>{t("wishlistActions")}</CardTitle>
                    <CardDescription>
                      {t("manageEntireWishlist")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <Button className="flex-1">
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        {t("addAllAvailableItems")}
                      </Button>
                      <Button variant="outline" className="flex-1">
                        {t("shareWishlist")}
                      </Button>
                      <Button variant="outline" className="flex-1">
                        {t("exportAsPDF")}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}