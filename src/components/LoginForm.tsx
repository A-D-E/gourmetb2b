import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAppStore } from '@/store/useAppStore';
import { apiService } from '@/services/api';
import { userShopService } from '@/services/userShopService';
import { Product } from '@/types';
import { UserShopProduct } from '@/types/userShop.types';
import { LANGUAGE_MAP, COUNTRY_MAP } from '@/lib/constants';

export function LoginForm() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { setUser, setIsAuthenticated, setProducts } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  
  // Pre-fill demo credentials in development
  const isDevelopment = import.meta.env.DEV;
  const [formData, setFormData] = useState({
    email: isDevelopment ? 'demo@demo.com' : '',
    password: isDevelopment ? 'demo123' : ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Use the API service to authenticate
      const response = await apiService.loginPRD({
        mail: formData.email,
        password: formData.password
      });

      if (response.success && response.data) {
        // Fetch user shop data with assigned products
        const userShopResponse = await userShopService.getUserShopData(response.data.user_id);
        
        if (userShopResponse.success && userShopResponse.data && userShopResponse.data.length > 0) {
          const userShopData = userShopResponse.data[0];
          const userData = userShopData.users_shop;
          
          // Extract all products from zugewiesene_produkte
          const allProducts: Product[] = [];
          userData.zugewiesene_produkte.forEach((assignment) => {
            assignment.artikel.forEach((artikel: UserShopProduct) => {
              // Determine product status based on available data
              const status = artikel.menge_von_diesem_artikel_bestellt_gesamt 
                ? 'active' 
                : 'inactive';
              
              // Extract numeric ID - handle both letter+number and pure number formats
              let numericId = 0;
              if (artikel.id) {
                const idMatch = artikel.id.match(/\d+/);
                numericId = idMatch ? parseInt(idMatch[0]) : 0;
              }
              
              allProducts.push({
                id: numericId,
                name: artikel.artikelname_de,
                sku: artikel.artikel_nr_gourmet_b2b.toString(),
                category: artikel.artikel_art?.toString() || 'Gourmet',
                price: artikel.vk_preis_b2b,
                cost: artikel.ek_preis || 0,
                stock: 100, // Default stock as it's not in the API response
                minStock: 10, // Default min stock
                unit: artikel.einheit?.toString() || 'Stück',
                description: artikel.beschreibung_de || '',
                // Use image_url if available, otherwise fallback to placeholder
                image: artikel.image_url || '/placeholder.png',
                status: status,
                supplier: artikel.artikelname_haendler || artikel.lieferant?.id || '',
                lastOrdered: new Date().toISOString(),
              });
            });
          });
          
          // Update products in store
          setProducts(allProducts);
          
          // Update Zustand store with user data
          setUser({
            id: response.data.user_id,
            userShopId: userShopData.id, // Store the users_shop ID (e.g., "MB7")
            email: formData.email,
            name: userData.firstname && userData.lastname 
              ? `${userData.firstname} ${userData.lastname}`
              : userData.username || formData.email.split('@')[0],
            isAuthenticated: true,
            language: LANGUAGE_MAP[userData.language as keyof typeof LANGUAGE_MAP] || 'de',
            company: userData.company || '',
            phone: userData.phone || '',
            website: userData.website || '',
            taxId: userData.tax_id || '',
            address: {
              street: userData.adress || '', // Note: API uses 'adress' not 'address'
              houseNumber: '',
              zipCode: userData.zip || '',
              city: userData.city || '',
              country: COUNTRY_MAP[userData.country as keyof typeof COUNTRY_MAP] || 'Germany'
            }
          });
        } else {
          // If no user shop data, set basic user info
          setUser({
            id: response.data.user_id,
            email: formData.email,
            name: formData.email.split('@')[0],
            isAuthenticated: true,
            language: 'de',
            company: '',
            phone: '',
            address: {
              street: '',
              houseNumber: '',
              zipCode: '',
              city: '',
              country: 'Deutschland'
            }
          });
        }
        
        setIsAuthenticated(true);

        toast({
          title: t("loginSuccessful"),
          description: t("welcomeToPortal"),
        });
        
        navigate('/dashboard');
      } else {
        toast({
          title: t("loginFailed"),
          description: response.error || t("invalidCredentials"),
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: t("error"),
        description: t("errorOccurred"),
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("login")}</CardTitle>
        <CardDescription>
          {t("loginDescription")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">{t("email")}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder={t("emailPlaceholder")}
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password">{t("password")}</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={isLoading}
          >
            {isLoading ? t("loggingIn") : t("login")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}