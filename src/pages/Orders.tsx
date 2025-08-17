import { useState } from "react";
import { useTranslation } from 'react-i18next';
import { Search, Filter, Package, Truck, CheckCircle, Clock, AlertCircle, Eye, RotateCcw, X, MapPin, User, Phone, Mail, Download, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { useAppStore } from "@/store/useAppStore";
import { useToast } from "@/hooks/use-toast";
import CheckoutProcess from "@/components/CheckoutProcess";
import { formatB2BPrice } from "@/lib/vat";
import { generateOrderDetails, generateOrderInvoice } from "@/lib/pdf-export";
import { exportOrdersToCSV } from "@/lib/csv-export";
import { Order, Product } from "@/types";

const getStatusColor = (status: string) => {
  switch (status) {
    case 'delivered':
      return 'bg-green-100 text-green-800 border-green-200 hover:bg-green-200 hover:text-green-900';
    case 'processing':
      return 'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200 hover:text-blue-900';
    case 'shipped':
      return 'bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-200 hover:text-purple-900';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-200 hover:text-yellow-900';
    case 'cancelled':
      return 'bg-red-100 text-red-800 border-red-200 hover:bg-red-200 hover:text-red-900';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200 hover:text-gray-900';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'delivered':
      return <CheckCircle className="h-4 w-4" />;
    case 'processing':
      return <Package className="h-4 w-4" />;
    case 'shipped':
      return <Truck className="h-4 w-4" />;
    case 'pending':
      return <Clock className="h-4 w-4" />;
    case 'cancelled':
      return <AlertCircle className="h-4 w-4" />;
    default:
      return <Package className="h-4 w-4" />;
  }
};

const getStatusDisplayName = (status: string, t: (key: string) => string) => {
  switch (status) {
    case 'delivered':
      return t('delivered');
    case 'processing':
      return t('processing');
    case 'shipped':
      return t('shipped');
    case 'pending':
      return t('pending');
    case 'cancelled':
      return t('cancelled');
    default:
      return status;
  }
};

export default function Orders() {
  const { t } = useTranslation();
  const { orders, updateOrderStatus, addToCart, products, cancelOrder } = useAppStore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<any[]>([]);
  const [checkoutTotal, setCheckoutTotal] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const processingOrders = orders.filter(o => o.status === 'processing').length;
  const deliveredOrders = orders.filter(o => o.status === 'delivered').length;

  const handleReorder = (order: Order) => {
    // Find products for checkout - create cart items structure
    const items: Array<{ productId: number; quantity: number; product?: Product }> = [];
    let total = 0;
    
    order.products.forEach((productName: string) => {
      const product = products.find(p => p.name === productName);
      if (product) {
        items.push({
          productId: product.id,
          quantity: 1,
          product: product
        });
        total += product.price;
      }
    });
    
    if (items.length === 0) {
      toast({
        title: t("error"),
        description: t("errorReorderMsg"),
        variant: "destructive"
      });
      return;
    }
    
    setCheckoutItems(items);
    setCheckoutTotal(total);
    setIsCheckoutOpen(true);
  };

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailsOpen(true);
  };

  const handleExportPDF = () => {
    if (selectedOrder) {
      generateOrderDetails(selectedOrder, products);
      toast({
        title: t("pdfExported"),
        description: t("pdfExportedDesc"),
      });
    }
  };

  const handleDownloadInvoice = () => {
    if (selectedOrder) {
      generateOrderInvoice(selectedOrder, products);
      toast({
        title: t("invoiceDownloaded"),
        description: t("invoiceDownloadedDesc"),
      });
    }
  };

  const handleCancelOrder = async (order: Order) => {
    // Mock API call
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay
      
      cancelOrder(order.id);
      
      toast({
        title: t("orderCancelled"),
        description: `${t("order")} ${order.id} ${t("orderCancelledMsg")}`,
      });
    } catch (error) {
      toast({
        title: t("errorCancel"),
        description: t("errorCancelMsg"),
        variant: "destructive"
      });
    }
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="flex items-center gap-2">
            <Package className="h-6 w-6" />
            <h1 className="text-xl font-semibold">{t("orders")}</h1>
          </div>
        </header>
        
        <div className="flex-1 space-y-6 p-6">
          {/* Stats Overview */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{t("total")}</p>
                    <p className="text-2xl font-bold">{totalOrders}</p>
                  </div>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{t("pending")}</p>
                    <p className="text-2xl font-bold">{pendingOrders}</p>
                  </div>
                  <Clock className="h-4 w-4 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{t("processing")}</p>
                    <p className="text-2xl font-bold">{processingOrders}</p>
                  </div>
                  <Package className="h-4 w-4 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{t("delivered")}</p>
                    <p className="text-2xl font-bold">{deliveredOrders}</p>
                  </div>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("searchOrdersPlaceholder")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder={t("filterStatusPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("allStatuses")}</SelectItem>
                  <SelectItem value="pending">{t("pending")}</SelectItem>
                  <SelectItem value="processing">{t("processing")}</SelectItem>
                  <SelectItem value="shipped">{t("shipped")}</SelectItem>
                  <SelectItem value="delivered">{t("delivered")}</SelectItem>
                  <SelectItem value="cancelled">{t("cancelled")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => exportOrdersToCSV(orders)} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              {t("csvExport")}
            </Button>
          </div>

          {/* Orders List */}
          <Card>
            <CardHeader>
              <CardTitle>{t("ordersOverview")}</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredOrders.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">{t("noOrdersFound")}</h3>
                  <p>{t("noOrdersFoundDesc")}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => (
                    <div key={order.id} className="border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div>
                            <h3 className="font-semibold text-lg">{order.customer}</h3>
                            <p className="text-sm text-muted-foreground">{order.customerEmail}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={getStatusColor(order.status)}>
                            {getStatusIcon(order.status)}
                            <span className="ml-1">{getStatusDisplayName(order.status, t)}</span>
                          </Badge>
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleViewDetails(order)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              {t("details")}
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleReorder(order)}
                              disabled={order.status === 'cancelled'}
                            >
                              <RotateCcw className="h-4 w-4 mr-2" />
                              {t("reorder")}
                            </Button>
                            {order.status !== 'cancelled' && order.status !== 'delivered' && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleCancelOrder(order)}
                              >
                                <X className="h-4 w-4 mr-2" />
                                {t("cancelOrder")}
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="font-medium">{t("orderNumber")}:</span>
                          <p className="text-muted-foreground">{order.id}</p>
                        </div>
                        <div>
                          <span className="font-medium">{t("amount")}:</span>
                          <div className="text-right">
                            <div className="font-semibold text-primary">
                              {formatB2BPrice(order.amount).main}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {formatB2BPrice(order.amount).sub}
                            </div>
                          </div>
                        </div>
                        <div>
                          <span className="font-medium">{t("date")}:</span>
                          <p className="text-muted-foreground">{order.date}</p>
                        </div>
                        <div>
                          <span className="font-medium">{t("items")}:</span>
                          <p className="text-muted-foreground">{order.items} {t("items")}</p>
                        </div>
                      </div>
                      
                      <div className="mt-3 pt-3 border-t">
                        <span className="font-medium text-sm">{t("productsList")}:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {order.products.map((product, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {product}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </SidebarInset>
      
      <CheckoutProcess
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderComplete={() => {
          setIsCheckoutOpen(false);
        toast({
          title: t("orderCompleted"),
          description: t("orderCompletedMsg"),
        });
        }}
        cartItems={checkoutItems}
        totalAmount={checkoutTotal}
        totalItems={checkoutItems.length}
      />

      {/* Order Details Modal */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between pr-10">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                {t("orderDetails")} - {selectedOrder?.id}
              </div>
              <div className="flex gap-3 mr-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportPDF}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  {t("pdfExport")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadInvoice}
                  className="flex items-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  {t("invoice")}
                </Button>
              </div>
            </DialogTitle>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-6">
              {/* Status und Grunddaten */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      {t("orderInformation")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t("orderNumber")}:</span>
                      <span className="font-medium">{selectedOrder.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t("status")}:</span>
                      <Badge className={getStatusColor(selectedOrder.status)}>
                        {getStatusIcon(selectedOrder.status)}
                        <span className="ml-1">{getStatusDisplayName(selectedOrder.status, t)}</span>
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t("date")}:</span>
                      <span className="font-medium">{selectedOrder.date}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t("items")}:</span>
                      <span className="font-medium">{selectedOrder.items}</span>
                    </div>
                    <div className="flex justify-between border-t pt-3">
                      <span className="text-muted-foreground">{t("totalAmount")}:</span>
                      <div className="text-right">
                        <div className="font-bold text-lg text-primary">
                          {formatB2BPrice(selectedOrder.amount).main}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatB2BPrice(selectedOrder.amount).sub}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <User className="h-5 w-5" />
                      {t("customerInfo")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t("company")}:</span>
                      <span className="font-medium">{selectedOrder.customer}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">E-Mail:</span>
                      <span className="font-medium">{selectedOrder.customerEmail}</span>
                    </div>
                    {selectedOrder.contactPerson && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("contactPerson")}:</span>
                        <span className="font-medium">{selectedOrder.contactPerson}</span>
                      </div>
                    )}
                    {selectedOrder.phone && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("phone")}:</span>
                        <span className="font-medium">{selectedOrder.phone}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Lieferadresse */}
              {selectedOrder.deliveryAddress && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      {t("shippingAddress")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1">
                      <div className="font-medium">
                        {selectedOrder.deliveryAddress.street} {selectedOrder.deliveryAddress.houseNumber}
                      </div>
                      <div>
                        {selectedOrder.deliveryAddress.zipCode} {selectedOrder.deliveryAddress.city}
                      </div>
                      <div>{selectedOrder.deliveryAddress.country}</div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Bestellte Produkte */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t("productsList")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {selectedOrder.products.map((productName: string, index: number) => {
                      const product = products.find(p => p.name === productName);
                      return (
                        <div key={index} className="flex items-center justify-between border-b pb-3 last:border-b-0">
                          <div className="flex items-center gap-3">
                            {product?.image && (
                              <img 
                                src={product.image} 
                                alt={productName}
                                className="w-12 h-12 object-cover rounded"
                              />
                            )}
                            <div>
                              <div className="font-medium">{productName}</div>
                              {product && (
                                <div className="text-sm text-muted-foreground">
                                  SKU: {product.sku} | {product.category}
                                </div>
                              )}
                            </div>
                          </div>
                          {product && (
                            <div className="text-right">
                              <div className="font-medium">
                                {formatB2BPrice(product.price).main}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {formatB2BPrice(product.price).sub}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}