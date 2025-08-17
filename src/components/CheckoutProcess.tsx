import { useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { ShoppingCart, CreditCard, MapPin, User, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAppStore } from "@/store/useAppStore";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatB2BPrice, calculateTotalVat } from "@/lib/vat";
import { CartItem, Product } from "@/types";

interface CheckoutProcessProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderComplete: () => void;
  cartItems: Array<CartItem & { product?: Product }>;
  totalAmount: number;
  totalItems: number;
}

const CheckoutProcess = ({ isOpen, onClose, onOrderComplete, cartItems, totalAmount, totalItems }: CheckoutProcessProps) => {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(1);
  const { addOrder, clearCart, user } = useAppStore();
  
  // Calculate VAT breakdown for checkout
  const checkoutTotals = calculateTotalVat(cartItems.map(item => ({
    price: item.product!.price,
    quantity: item.quantity
  })));
  
  // Initialisiere orderData direkt mit User-Daten wenn verfügbar
  const [orderData, setOrderData] = useState(() => ({
    // Kontaktinformationen - direkt aus User-Profil
    company: user?.company || "",
    contactPerson: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    
    // Lieferadresse - direkt aus User-Profil
    address: `${user?.address?.street || ""} ${user?.address?.houseNumber || ""}`.trim(),
    zipCode: user?.address?.zipCode || "",
    city: user?.address?.city || "",
    country: user?.address?.country || "Germany",
    
    // Zahlungsart
    paymentMethod: "",
    
  }));

  // Effect um sicherzustellen, dass bei Änderungen des Users oder beim Öffnen die Daten aktualisiert werden
  useEffect(() => {
    console.log("CheckoutProcess: user data changed or modal opened", { user, isOpen });
    if (user) {
      setOrderData(prev => ({
        ...prev,
        company: user.company || prev.company,
        contactPerson: user.name || prev.contactPerson,
        email: user.email || prev.email,
        phone: user.phone || prev.phone,
        address: `${user.address?.street || ""} ${user.address?.houseNumber || ""}`.trim() || prev.address,
        zipCode: user.address?.zipCode || prev.zipCode,
        city: user.address?.city || prev.city,
        country: user.address?.country || prev.country || "Germany"
      }));
    }
  }, [user, isOpen]);

  const { toast } = useToast();

  const steps = [
    { number: 1, title: t('contactData'), icon: User },
    { number: 2, title: t('deliveryAddress'), icon: MapPin },
    { number: 3, title: t('paymentMethod'), icon: CreditCard },
    { number: 4, title: t('confirmation'), icon: Check }
  ];

  const handleInputChange = (field: string, value: string) => {
    setOrderData(prev => ({ ...prev, [field]: value }));
  };

  const validateStep = (step: number) => {
    switch (step) {
      case 1:
        return orderData.company && orderData.contactPerson && orderData.email && orderData.phone;
      case 2:
        return orderData.address && orderData.zipCode && orderData.city;
      case 3:
        return orderData.paymentMethod;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    } else {
      toast({
        title: t('incompleteData'),
        description: t('fillAllRequiredFields'),
        variant: "destructive"
      });
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const completeOrder = () => {
    const newOrder = {
      id: `ORD-${Date.now()}`,
      customer: orderData.company,
      customerEmail: orderData.email,
      amount: totalAmount,
      status: "pending",
      date: new Date().toLocaleDateString('de-DE'),
      items: totalItems,
      products: cartItems.map(item => item.product!.name),
      contactPerson: orderData.contactPerson,
      phone: orderData.phone,
      deliveryAddress: {
        address: orderData.address,
        zipCode: orderData.zipCode,
        city: orderData.city,
        country: orderData.country
      },
      paymentMethod: orderData.paymentMethod
    };

    addOrder(newOrder);
    clearCart();
    
    // Alle Dialoge schließen und zurücksetzen
    onClose();
    onOrderComplete(); // Cart auch schließen
    setCurrentStep(1);
    // Reset zu User-Profildaten
    if (user) {
      setOrderData({
        company: user.company || "",
        contactPerson: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: `${user.address?.street || ""} ${user.address?.houseNumber || ""}`.trim(),
        zipCode: user.address?.zipCode || "",
        city: user.address?.city || "",
        country: user.address?.country || "Germany",
        paymentMethod: ""
      });
    }
    
    toast({
      title: t('orderSuccessfullyPlaced'),
      description: `${t('order')} ${newOrder.id} ${t('wasCreatedAndBeingProcessed')}`,
      duration: 5000,
    });
  };

  const renderStepContent = () => {
    // Wenn Benutzer nicht eingeloggt ist, zeige Login-Hinweis
    if (!user) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <User className="h-16 w-16 text-muted-foreground" />
          <h3 className="text-xl font-semibold">{t('loginRequired')}</h3>
          <p className="text-muted-foreground text-center max-w-md">
            {t('loginRequiredDesc')}
          </p>
          <Button onClick={() => {
            onClose();
            window.location.href = '/';
          }}>
            {t('goToLogin')}
          </Button>
        </div>
      );
    }
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="company">{t('companyName')} *</Label>
                <Input
                  id="company"
                  value={orderData.company}
                  onChange={(e) => handleInputChange("company", e.target.value)}
                  placeholder={t('companyNamePlaceholder')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactPerson">{t('contactPerson')} *</Label>
                <Input
                  id="contactPerson"
                  value={orderData.contactPerson}
                  onChange={(e) => handleInputChange("contactPerson", e.target.value)}
                  placeholder={t('firstLastNamePlaceholder')}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">{t('email')} *</Label>
                <Input
                  id="email"
                  type="email"
                  value={orderData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder={t('emailPlaceholder')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">{t('phone')} *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={orderData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder={t('phonePlaceholder')}
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="address">{t('address')} *</Label>
              <Input
                id="address"
                value={orderData.address}
                onChange={(e) => handleInputChange("address", e.target.value)}
                placeholder={t('addressPlaceholder')}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="zipCode">{t('zipCode')} *</Label>
                <Input
                  id="zipCode"
                  value={orderData.zipCode}
                  onChange={(e) => handleInputChange("zipCode", e.target.value)}
                  placeholder={t('zipCodePlaceholder')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">{t('city')} *</Label>
                <Input
                  id="city"
                  value={orderData.city}
                  onChange={(e) => handleInputChange("city", e.target.value)}
                  placeholder={t('cityPlaceholder')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">{t('country')}</Label>
                <Select value={orderData.country} onValueChange={(value) => handleInputChange("country", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Germany">{t('countryGermany')}</SelectItem>
                    <SelectItem value="France">{t('countryFrance')}</SelectItem>
                    <SelectItem value="Spain">{t('countrySpain')}</SelectItem>
                    <SelectItem value="Other">{t('countryOther')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Zahlungsart auswählen *</Label>
              <div className="grid grid-cols-1 gap-3">
                {[
                  { value: "invoice", label: "Kauf auf Rechnung", desc: "Zahlung innerhalb von 14 Tagen" },
                  { value: "advance", label: "Vorkasse", desc: "Volle Zahlung vor Lieferung" },
                  { value: "card", label: "Kreditkarte", desc: "Sofortige Zahlung per Kreditkarte" },
                  { value: "sepa", label: "SEPA-Lastschrift", desc: "Abbuchung vom Bankkonto" }
                ].map((payment) => (
                  <Card 
                    key={payment.value}
                    className={`cursor-pointer transition-colors ${
                      orderData.paymentMethod === payment.value ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => handleInputChange("paymentMethod", payment.value)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 rounded-full border-2 ${
                          orderData.paymentMethod === payment.value 
                            ? 'bg-primary border-primary' 
                            : 'border-gray-300'
                        }`} />
                        <div>
                          <div className="font-medium">{payment.label}</div>
                          <div className="text-sm text-muted-foreground">{payment.desc}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            {/* Bestellzusammenfassung */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bestellzusammenfassung</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.productId} className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span>{item.product!.name} x {item.quantity}</span>
                      <div className="text-right">
                        <div className="font-medium text-sm">
                          {formatB2BPrice(item.product!.price * item.quantity).main}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatB2BPrice(item.product!.price * item.quantity).sub}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Netto:</span>
                    <span>€{checkoutTotals.totalNet.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>MwSt. (19%):</span>
                    <span>€{checkoutTotals.totalVat.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg border-t pt-2">
                    <span>Gesamtsumme:</span>
                    <span>€{totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Kontakt- und Lieferdaten */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Kontaktdaten</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div><strong>Firma:</strong> {orderData.company}</div>
                  <div><strong>Ansprechpartner:</strong> {orderData.contactPerson}</div>
                  <div><strong>E-Mail:</strong> {orderData.email}</div>
                  <div><strong>Telefon:</strong> {orderData.phone}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Lieferadresse</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div>{orderData.address}</div>
                  <div>{orderData.zipCode} {orderData.city}</div>
                  <div>{orderData.country}</div>
                  <div><strong>Zahlungsart:</strong> {
                    orderData.paymentMethod === "invoice" ? "Kauf auf Rechnung" :
                    orderData.paymentMethod === "advance" ? "Vorkasse" :
                    orderData.paymentMethod === "card" ? "Kreditkarte" :
                    orderData.paymentMethod === "sepa" ? "SEPA-Lastschrift" : ""
                  }</div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            {t('checkout')}
          </DialogTitle>
        </DialogHeader>

        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-8">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                currentStep >= step.number
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              }`}>
                <step.icon className="h-4 w-4" />
              </div>
              <span className={`ml-2 text-sm ${
                currentStep >= step.number ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                {step.title}
              </span>
              {index < steps.length - 1 && (
                <div className={`w-8 h-px mx-4 ${
                  currentStep > step.number ? 'bg-primary' : 'bg-muted'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="min-h-[400px]">
          {renderStepContent()}
        </div>

        {/* Navigation Buttons - nur anzeigen wenn User eingeloggt ist */}
        {user && (
          <div className="flex justify-between pt-6 border-t">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('back')}
            </Button>

            {currentStep < 4 ? (
              <Button onClick={nextStep}>
                {t('next')}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={completeOrder}>
                <Check className="h-4 w-4 mr-2" />
                {t('completeOrder')}
              </Button>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CheckoutProcess;
