import { useTranslation } from 'react-i18next';
import { Header } from '@/components/Header';
import { SimpleFooter } from '@/components/SimpleFooter';
import { LoginForm } from '@/components/LoginForm';

export default function Store() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto space-y-8">
          <div className="text-center">
            <img 
              src="/lovable-uploads/5212c19c-cfae-48ed-b0ef-28330f050b59.png" 
              alt="Gourmet B2B" 
              className="h-16 w-16 mx-auto mb-4"
            />
            <h1 className="text-3xl font-bold text-foreground">
              GOURMET<span className="text-primary">B2B</span>
            </h1>
            <p className="text-muted-foreground mt-2">
              {t("b2bPortalForPartners")}
            </p>
          </div>

          <LoginForm />

          {/* B2B Info */}
          <div className="bg-muted/30 rounded-lg p-6 text-center">
            <h3 className="text-xl font-semibold mb-4">{t("whyGourmetB2B")}</h3>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-medium mb-1">{t("exclusiveWholesalePrices")}</h4>
                <p className="text-muted-foreground">
                  {t("exclusiveWholesalePricesDesc")}
                </p>
              </div>
              <div>
                <h4 className="font-medium mb-1">{t("premiumQuality")}</h4>
                <p className="text-muted-foreground">
                  {t("premiumQualityDesc")}
                </p>
              </div>
              <div>
                <h4 className="font-medium mb-1">{t("reliableDelivery")}</h4>
                <p className="text-muted-foreground">
                  {t("reliableDeliveryDesc")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <SimpleFooter />
    </div>
  );
}