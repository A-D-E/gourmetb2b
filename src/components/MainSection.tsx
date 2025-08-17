import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export const MainSection = () => {
  const { t } = useTranslation();
  const heroImages = [
    "/lovable-uploads/90d9854c-7f4c-4c4a-b7c6-caa341ee495d.png",
    "/lovable-uploads/1b20546a-3386-4a02-9fa1-993280b0c82c.png",
    "/lovable-uploads/429575b2-2cb2-4ac3-b0f9-a138f3f55532.png",
    "/lovable-uploads/eb0501d1-6614-4dab-90b3-6d3aab72afc6.png"
  ];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => prevIndex + 1);
    }, 7000); // Change image every 7 seconds

    return () => clearInterval(interval);
  }, []);
  return (
    <main className="bg-white">
      {/* Hero Image Section */}
      <section className="relative">
        <div className="w-full h-[60vh] overflow-hidden relative">
          {heroImages.map((image, index) => (
            <img
              key={index}
              src={image}
              alt={`Spanish Gourmet ${index + 1}`}
              className={`w-full h-full object-cover absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                index === (currentImageIndex % heroImages.length) ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Absolutely positioned logo between hero and brand sections */}
      <div className="absolute left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10" style={{top: '60vh'}}>
        <img 
          src="/lovable-uploads/5212c19c-cfae-48ed-b0ef-28330f050b59.png" 
          alt="Gourmet B2B Seal" 
          className="h-64 w-64 drop-shadow-lg"
        />
      </div>

      {/* Brand Section */}
      <section className="py-12 text-center bg-white">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-light text-foreground mb-2 tracking-wide">
            {t('gourmetB2B')}
          </h1>
          <p className="text-lg text-muted-foreground tracking-widest uppercase">
            {t('barcelona')}
          </p>
        </div>
      </section>

      {/* Main Content Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-8 tracking-wide">
              {t('heading')}
            </h2>
            
            <p className="text-base text-muted-foreground mb-6 leading-relaxed">
              {t('subheading')}
            </p>

            {/* Decorative Divider */}
            <div className="flex items-center justify-center my-8">
              <div className="h-px bg-border flex-1 max-w-xs"></div>
              <img 
                src="/lovable-uploads/a941ebd3-c09c-4711-80ce-8fe7ba39bc16.png" 
                alt="Divider" 
                className="h-6 mx-4"
              />
              <div className="h-px bg-border flex-1 max-w-xs"></div>
            </div>

            <div className="space-y-4 text-base text-muted-foreground leading-relaxed mb-8">
              <p>
                {t('description1')}
              </p>
              <p>
                {t('description2')}
              </p>
              <p>
                {t('description3')}
              </p>
              <p>
                {t('description4')}
              </p>
            </div>

            <a href="/store" className="bg-primary text-primary-foreground px-8 py-3 rounded font-medium hover:bg-primary/90 transition-colors mb-16 inline-block">
              {t('discoverShop')}
            </a>
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 max-w-2xl">
          <h3 className="text-2xl font-semibold text-foreground mb-8">{t('sendMail')}</h3>
          
          <form className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('name')} <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('email')} <span className="text-primary">*</span>
              </label>
              <input
                type="email"
                className="w-full px-3 py-2 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('subject')} <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('message')} <span className="text-primary">*</span>
              </label>
              <textarea
                rows={6}
                className="w-full px-3 py-2 border border-border rounded focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                required
              ></textarea>
            </div>

            <button
              type="submit"
              className="bg-primary text-primary-foreground px-8 py-3 rounded font-medium hover:bg-primary/90 transition-colors"
            >
              {t('submit')}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
};