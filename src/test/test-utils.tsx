import React, { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { I18nextProvider } from 'react-i18next'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

// Initialize i18n for tests with comprehensive translations
i18n
  .use(initReactI18next)
  .init({
    lng: 'en',
    fallbackLng: 'en',
    ns: ['translation'],
    defaultNS: 'translation',
    debug: false,
    interpolation: {
      escapeValue: false,
    },
    resources: {
      en: {
        translation: {
          // Common UI elements
          home: 'Home',
          store: 'Store',
          products: 'Products',
          orders: 'Orders',
          wishlist: 'Wishlist',
          settings: 'Settings',
          logout: 'Logout',
          login: 'Login',
          email: 'Email',
          password: 'Password',
          
          // Form labels
          companyName: 'Company Name',
          contactPerson: 'Contact Person',
          contactData: 'Contact Data',
          deliveryAddress: 'Delivery Address',
          paymentMethod: 'Payment Method',
          confirmation: 'Confirmation',
          address: 'Address',
          
          // Actions
          save: 'Save',
          cancel: 'Cancel',
          next: 'Next',
          back: 'Back',
          completeOrder: 'Complete Order',
          addToCart: 'Add to Cart',
          remove: 'Remove',
          details: 'Details',
          buy: 'Buy',
          reorder: 'Reorder',
          cancelOrder: 'Cancel Order',
          
          // Status
          pending: 'Pending',
          processing: 'Processing',
          delivered: 'Delivered',
          cancelled: 'Cancelled',
          inStock: 'In Stock',
          outOfStock: 'Out of Stock',
          inactive: 'Inactive',
          active: 'Active',
          total: 'Total',
          
          // Messages
          loginRequired: 'Login Required',
          loginRequiredDesc: 'Please login to continue',
          goToLogin: 'Go to Login',
          searchProducts: 'Search products',
          searchOrders: 'Search orders',
          searchOrdersPlaceholder: 'Search orders...',
          searchWishlist: 'Search wishlist',
          filterStatusPlaceholder: 'Filter by status',
          allCategories: 'All Categories',
          allStatus: 'All Status',
          csvExport: 'CSV Export',
          pdfExport: 'PDF Export',
          exportAsPDF: 'Export as PDF',
          invoice: 'Invoice',
          
          // Wishlist
          productsOnWishlist: 'Products on your wishlist',
          yourWishlistIsEmpty: 'Your wishlist is empty',
          addProductsToWishlist: 'Add products to wishlist',
          browseProducts: 'Browse Products',
          noProductsFoundWishlist: 'No products found',
          tryDifferentSearch: 'Try different search',
          addAllToCart: 'Add All to Cart',
          shareWishlist: 'Share Wishlist',
          wishlistActions: 'Wishlist Actions',
          manageEntireWishlist: 'Manage Entire Wishlist',
          addAllAvailableItems: 'Add All Available Items',
          added: 'Added',
          
          // Orders
          orderDetails: 'Order Details',
          customerInfo: 'Customer Info',
          shippingAddress: 'Shipping Address',
          noOrdersFound: 'No Orders Found',
          noOrdersFoundDesc: 'No orders found',
          
          // Products
          productDetails: 'Product Details',
          productsDesc: 'Manage your products',
          noProductsFound: 'No Products Found',
          noProductsFoundDesc: 'No products found',
          lowStock: 'Low Stock',
          sku: 'SKU',
          
          // Settings
          settingsDesc: 'Manage your settings',
          profile: 'Profile',
          company: 'Company',
          security: 'Security',
          firstname: 'First Name',
          lastname: 'Last Name',
          phone: 'Phone',
          website: 'Website',
          city: 'City',
          zipCode: 'Zip Code',
          taxId: 'Tax ID',
          saving: 'Saving...',
          languageGerman: 'German',
          languageEnglish: 'English',
          languageSpanish: 'Spanish',
          languageFrench: 'French',
          countryGermany: 'Germany',
          countryFrance: 'France',
          countrySpain: 'Spain',
          countryOther: 'Other',
          securitySettings: 'Security Settings',
          changePassword: 'Change Password',
          currentSession: 'Current Session',
          lastActivity: 'Last Activity',
          resetPassword: 'Reset Password',
          continue: 'Continue',
          newPassword: 'New Password',
          confirmPassword: 'Confirm Password',
          
          // Checkout
          checkout: 'Checkout',
          'Kauf auf Rechnung': 'Invoice',
          'Vorkasse': 'Prepayment',
          'Kreditkarte': 'Credit Card',
          'SEPA-Lastschrift': 'SEPA Direct Debit',
          'Zahlungsart auswählen *': 'Select Payment Method *',
          'Bestellzusammenfassung': 'Order Summary',
          'Zahlungsart:': 'Payment Method:',
          'Netto:': 'Net:',
          'MwSt. (19%):': 'VAT (19%):',
          'Gesamtsumme:': 'Total:',
          
          // Navigation
          navigation: 'Navigation',
          b2bPortal: 'B2B Portal',
          
          // Demo
          demoUser: 'Demo User',
          demoAccess: 'Demo Access',
          tryDemoAccount: 'Try Demo Account',
          
          // Other
          loading: 'Loading...',
          error: 'Error',
          success: 'Success',
        },
      },
    },
  })

const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      cacheTime: 0,
    },
    mutations: {
      retry: false,
    },
  },
})

const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  const testQueryClient = createTestQueryClient()
  
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={testQueryClient}>
        <BrowserRouter>
          {children}
        </BrowserRouter>
      </QueryClientProvider>
    </I18nextProvider>
  )
}

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) => render(ui, { wrapper: AllTheProviders, ...options })

export * from '@testing-library/react'
export { customRender as render }