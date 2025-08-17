import { useTranslation } from 'react-i18next';

export const SimpleFooter = () => {
  const { t } = useTranslation();
  
  return (
    <footer className="bg-gray-800 text-white py-8">
      <div className="container mx-auto px-4 text-center">
        <p className="text-sm">
          © {t('copyright')} 2024 - Gourmet B2B
        </p>
      </div>
    </footer>
  );
};