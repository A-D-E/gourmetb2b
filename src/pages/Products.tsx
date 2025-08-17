import { useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { AppSidebar } from '@/components/AppSidebar';
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Product } from "@/components/Product";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Package, 
  Search,
  Filter,
  Plus,
  Edit,
  Eye,
  MoreHorizontal,
  ShoppingCart,
  Heart,
  Truck,
  Calendar,
  Building,
  Tags,
  BarChart3,
  Download
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAppStore } from "@/store/useAppStore";
import { useToast } from "@/hooks/use-toast";
import { Cart } from "@/components/Cart";
import { formatB2BPrice } from "@/lib/vat";
import { exportProductsToCSV } from "@/lib/csv-export";

const categories = ["Alle", "Schinken", "Wurst", "Olivenöl", "Käse", "Wein"];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active': return 'bg-green-100 text-green-800';
    case 'low_stock': return 'bg-yellow-100 text-yellow-800';
    case 'out_of_stock': return 'bg-red-100 text-red-800';
    case 'inactive': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusText = (status: string, t: (key: string) => string) => {
  switch (status) {
    case 'active': return t('active');
    case 'low_stock': return t('lowStock');
    case 'out_of_stock': return t('outOfStock');
    case 'inactive': return t('inactive');
    default: return status;
  }
};

export default function Products() {
  const { t } = useTranslation();
  const { products, addToCart, addToWishlist, removeFromWishlist, wishlist, setProducts } = useAppStore();
  const { toast } = useToast();
  
  // Log products when component mounts
  useEffect(() => {
    console.log('Products component mounted, current products:', products);
  }, [products]);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Alle');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const handleAddToCart = (product: Product) => {
    if (product.status === 'out_of_stock') {
      toast({
        title: t('notAvailable'),
        description: t('productOutOfStock'),
        variant: "destructive",
      });
      return;
    }
    
    console.log('Adding product to cart:', product);
    addToCart(product.id, 1);
    toast({
      title: t('addedToCart'),
      description: `${product.name} ${t('productAddedToCart')}`,
    });
  };

  const handleAddToWishlist = (product: Product) => {
    const isInWishlist = wishlist.some(item => item.productId === product.id);
    
    if (isInWishlist) {
      removeFromWishlist(product.id);
      toast({
        title: t('removedFromWishlist'),
        description: `${product.name} ${t('productRemovedFromWishlist')}`,
      });
    } else {
      addToWishlist(product.id);
      toast({
        title: t('addedToWishlist'),
        description: `${product.name} ${t('productAddedToWishlist')}`,
      });
    }
  };

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailsOpen(true);
  };

  const isInWishlist = (productId: number) => {
    return wishlist.some(item => item.productId === productId);
  };

  // Use products from store
  const productsToUse = products;

  const filteredProducts = productsToUse.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'Alle' || product.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || product.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const productStats = {
    total: productsToUse.length,
    active: productsToUse.filter(p => p.status === 'active').length,
    lowStock: productsToUse.filter(p => p.status === 'low_stock').length,
    outOfStock: productsToUse.filter(p => p.status === 'out_of_stock').length
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        
        <div className="flex-1">
          <header className="h-12 flex items-center justify-between border-b bg-background px-4">
            <div className="flex items-center">
              <SidebarTrigger />
              <div className="ml-4">
                <h1 className="text-lg font-semibold">{t('products')}</h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Cart />
            </div>
          </header>

          <main className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  {t('products')}
                </h1>
                <p className="text-muted-foreground">
                  {t('productsDesc')}
                </p>
              </div>
              <Button onClick={() => exportProductsToCSV(productsToUse)} variant="outline" className="mt-4 md:mt-0">
                <Download className="h-4 w-4 mr-2" />
                {t('csvExport')}
              </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{t('total')}</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{productStats.total}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{t('active')}</CardTitle>
                  <div className="h-2 w-2 rounded-full bg-green-500"></div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{productStats.active}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{t('lowStock')}</CardTitle>
                  <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{productStats.lowStock}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{t('outOfStock')}</CardTitle>
                  <div className="h-2 w-2 rounded-full bg-red-500"></div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{productStats.outOfStock}</div>
                </CardContent>
              </Card>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder={t('searchProducts')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full md:w-48">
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

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allStatus')}</SelectItem>
                  <SelectItem value="active">{t('active')}</SelectItem>
                  <SelectItem value="low_stock">{t('lowStock')}</SelectItem>
                  <SelectItem value="out_of_stock">{t('outOfStock')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map(product => (
                <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  {product.image && (
                    <div className="aspect-square overflow-hidden relative">
                      <img
                        src={product.image || '/placeholder.png'}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = '/placeholder.png';
                        }}
                      />
                      {/* Wishlist Button */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`absolute top-3 right-3 bg-white/80 hover:bg-white transition-colors shadow-sm ${
                          isInWishlist(product.id) ? 'text-red-500 hover:text-red-600' : 'hover:text-red-500'
                        }`}
                        onClick={() => handleAddToWishlist(product)}
                      >
                        <Heart className={`h-4 w-4 ${isInWishlist(product.id) ? 'fill-current' : ''}`} />
                      </Button>
                    </div>
                  )}
                  
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg line-clamp-2 mb-1">
                          {product.name}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          SKU: {product.sku}
                        </p>
                      </div>
                      <Badge className={getStatusColor(product.status)}>
                        {getStatusText(product.status, t)}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">{t('category')}:</span>
                        <span className="text-sm">{product.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">{t('stock')}:</span>
                        <span className={`text-sm font-medium ${
                          product.stock <= product.minStock ? 'text-red-600' : 'text-green-600'
                        }`}>
                          {product.stock} {product.unit}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">{t('price')}:</span>
                        <div className="text-right">
                          <div className="text-lg font-bold text-primary">
                            {formatB2BPrice(product.price).main}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {formatB2BPrice(product.price).sub}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleAddToCart(product)}
                        disabled={product.status === 'out_of_stock'}
                      >
                        <ShoppingCart className="h-4 w-4 mr-1" />
                        {product.status === 'out_of_stock' ? t('outOfStock') : t('buy')}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleViewDetails(product)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        {t('details')}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground text-lg">
                  {t('noProductsFound')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t('noProductsFoundDesc')}
                </p>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Product Details Modal */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              {t('productDetails')} - {selectedProduct?.name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedProduct && (
            <div className="space-y-6">
              {/* Produktbild und Grunddaten */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  {selectedProduct.image && (
                    <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <img 
                        src={selectedProduct.image} 
                        alt={selectedProduct.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  {/* Status und Actions */}
                  <div className="flex gap-2">
                    <Badge variant={selectedProduct.status === 'active' ? 'default' : 'destructive'}>
                      {getStatusText(selectedProduct.status, t)}
                    </Badge>
                    {selectedProduct.stock <= selectedProduct.minStock && (
                      <Badge variant="outline" className="text-orange-600 border-orange-200">
                        {t('lowStock')}
                      </Badge>
                    )}
                  </div>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Tags className="h-5 w-5" />
                      {t('productInfo')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">SKU:</span>
                      <span className="font-medium">{selectedProduct.sku}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('category')}:</span>
                      <span className="font-medium">{selectedProduct.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('unit')}:</span>
                      <span className="font-medium">{selectedProduct.unit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('available')}:</span>
                      <Badge variant={selectedProduct.stock > 0 ? 'default' : 'destructive'}>
                        {selectedProduct.stock > 0 ? t('yes') : t('no')}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('supplier')}:</span>
                      <span className="font-medium">{selectedProduct.supplier}</span>
                    </div>
                    <div className="flex justify-between border-t pt-3">
                      <span className="text-muted-foreground">{t('salePrice')}:</span>
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary">
                          {formatB2BPrice(selectedProduct.price).main}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatB2BPrice(selectedProduct.price).sub}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>


              {/* Beschreibung und weitere Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t('productDescription')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {selectedProduct.description}
                  </p>
                  
                  <div className="mt-4 pt-4 border-t flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {t('lastOrdered')}: {selectedProduct.lastOrdered}
                    </div>
                    <div className="flex items-center gap-1">
                      <Building className="h-4 w-4" />
                      {t('supplier')}: {selectedProduct.supplier}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t">
                <Button variant="outline" className="flex-1">
                  <Download className="h-4 w-4 mr-2" />
                  {t('downloadProductSheet')}
                </Button>
                <Button 
                  onClick={() => {
                    handleAddToCart(selectedProduct);
                    setIsDetailsOpen(false);
                  }}
                  disabled={selectedProduct.status !== 'active' || selectedProduct.stock === 0}
                  className="flex-1"
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  {t('addToCart')}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}