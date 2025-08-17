import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useTranslation } from 'react-i18next';
import { Cart } from "@/components/Cart";
import { useAppStore } from '@/store/useAppStore';

export const Header = () => {
  const { t, i18n } = useTranslation();
  const { updateUserLanguage } = useAppStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    updateUserLanguage(lang);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-border/40">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <img 
              src="/lovable-uploads/5212c19c-cfae-48ed-b0ef-28330f050b59.png" 
              alt="Gourmet B2B" 
              className="h-12 w-12"
            />
          </div>

          <div className="flex items-center gap-4">

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            <a href="/" className="text-foreground hover:text-primary transition-colors font-medium">
              {t('home')}
            </a>
            <a href="/store" className="text-foreground hover:text-primary transition-colors font-medium">
              {t('store')}
            </a>
          </nav>

          {/* Language Flags and Cart */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2">
              <button onClick={() => changeLanguage('fr')} className="hover:opacity-70 transition-opacity">
                <img src="https://flagcdn.com/w20/fr.png" alt="Français" className="w-5 h-auto" />
              </button>
              <button onClick={() => changeLanguage('de')} className="hover:opacity-70 transition-opacity">
                <img src="https://flagcdn.com/w20/de.png" alt="Deutsch" className="w-5 h-auto" />
              </button>
              <button onClick={() => changeLanguage('es')} className="hover:opacity-70 transition-opacity">
                <img src="https://flagcdn.com/w20/es.png" alt="Español" className="w-5 h-auto" />
              </button>
              <button onClick={() => changeLanguage('en')} className="hover:opacity-70 transition-opacity">
                <img src="https://flagcdn.com/w20/gb.png" alt="English" className="w-5 h-auto" />
              </button>
            </div>
            
            <Cart />

            {/* Mobile menu button */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border/40">
            <nav className="flex flex-col space-y-4">
              <a href="/" className="text-foreground hover:text-primary transition-colors px-2 py-1">
                {t('home')}
              </a>
              <a href="/store" className="text-foreground hover:text-primary transition-colors px-2 py-1">
                {t('store')}
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};