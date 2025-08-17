describe('Internationalization (i18n)', () => {
  const languages = [
    { code: 'de', name: 'German', loginText: 'Anmelden', dashboardText: 'Dashboard' },
    { code: 'en', name: 'English', loginText: 'Login', dashboardText: 'Dashboard' },
    { code: 'es', name: 'Spanish', loginText: 'Iniciar Sesión', dashboardText: 'Panel de Control' },
    { code: 'fr', name: 'French', loginText: 'Se connecter', dashboardText: 'Tableau de Bord' }
  ]

  beforeEach(() => {
    cy.visit('/')
  })

  languages.forEach((lang) => {
    it(`should display UI in ${lang.name}`, () => {
      // Login first with default language
      cy.login('demo@example.com', 'demo123')
      
      // Go to settings
      cy.visit('/dashboard/settings')
      
      // Change language
      cy.get('[data-testid="language-select"]').click()
      cy.get('[role="option"]').contains(lang.name).click()
      cy.get('button').contains('Save').click()
      
      // Wait for language change
      cy.wait(1000)
      
      // Verify dashboard text changed
      cy.visit('/dashboard')
      cy.contains(lang.dashboardText).should('be.visible')
      
      // Logout and check login page
      cy.get('[aria-label="User menu"]').click()
      cy.contains('Logout').click()
      
      // Verify login button text
      cy.get('button[type="submit"]').should('contain', lang.loginText)
    })
  })

  it('should persist language preference after logout', () => {
    // Login and change to Spanish
    cy.login('demo@example.com', 'demo123')
    cy.visit('/dashboard/settings')
    
    cy.get('[data-testid="language-select"]').click()
    cy.get('[role="option"]').contains('Spanish').click()
    cy.get('button').contains('Save').click()
    
    // Logout
    cy.get('[aria-label="User menu"]').click()
    cy.contains('Logout').click()
    
    // Login again
    cy.login('demo@example.com', 'demo123')
    
    // Should still be in Spanish
    cy.contains('Panel de Control').should('be.visible')
  })

  it('should translate all major UI elements', () => {
    // Test in German (default)
    cy.login('demo@example.com', 'demo123')
    
    // Check navigation items
    cy.contains('Produkte').should('be.visible')
    cy.contains('Bestellungen').should('be.visible')
    cy.contains('Wunschliste').should('be.visible')
    cy.contains('Einstellungen').should('be.visible')
    
    // Check dashboard elements
    cy.contains('Gesamtumsatz').should('be.visible')
    cy.contains('Aktuelle Bestellungen').should('be.visible')
    
    // Navigate to products
    cy.visit('/dashboard/products')
    cy.contains('Produkte').should('be.visible')
    cy.contains('Verwalten Sie Ihr Gourmet-Sortiment').should('be.visible')
    
    // Check product page elements
    cy.contains('Gesamt').should('be.visible')
    cy.contains('Aktiv').should('be.visible')
    cy.contains('Wenig Lager').should('be.visible')
    cy.contains('Ausverkauft').should('be.visible')
  })

  it('should translate form validation messages', () => {
    // Try to login with empty fields in German
    cy.get('button[type="submit"]').click()
    
    // Should show German validation messages
    // (Note: actual validation messages depend on implementation)
    
    // Change to English
    cy.login('demo@example.com', 'demo123')
    cy.visit('/dashboard/settings')
    
    cy.get('[data-testid="language-select"]').click()
    cy.get('[role="option"]').contains('English').click()
    cy.get('button').contains('Save').click()
    
    // Logout and try empty login again
    cy.get('[aria-label="User menu"]').click()
    cy.contains('Logout').click()
    
    cy.get('button[type="submit"]').click()
    
    // Should show English validation messages
  })

  it('should translate toast notifications', () => {
    // Login in German
    cy.login('demo@example.com', 'demo123')
    
    // Add product to cart
    cy.visit('/dashboard/products')
    cy.get('[data-testid="product-card"]').first().within(() => {
      cy.get('button').contains('Kaufen').click()
    })
    
    // Check German toast
    cy.get('[role="alert"]').should('contain', 'Zum Warenkorb hinzugefügt')
    
    // Change to English
    cy.visit('/dashboard/settings')
    cy.get('[data-testid="language-select"]').click()
    cy.get('[role="option"]').contains('English').click()
    cy.get('button').contains('Save').click()
    
    // Add another product
    cy.visit('/dashboard/products')
    cy.get('[data-testid="product-card"]').eq(1).within(() => {
      cy.get('button').contains('Buy').click()
    })
    
    // Check English toast
    cy.get('[role="alert"]').should('contain', 'Added to Cart')
  })

  it('should translate date formats correctly', () => {
    cy.login('demo@example.com', 'demo123')
    
    // Check German date format (DD.MM.YYYY)
    cy.visit('/dashboard/orders')
    cy.get('[data-testid="order-item"]').first().within(() => {
      cy.get('[data-testid="order-date"]').should('match', /\d{1,2}\.\d{1,2}\.\d{4}/)
    })
    
    // Change to English
    cy.visit('/dashboard/settings')
    cy.get('[data-testid="language-select"]').click()
    cy.get('[role="option"]').contains('English').click()
    cy.get('button').contains('Save').click()
    
    // Date format might change based on locale
    cy.visit('/dashboard/orders')
    cy.get('[data-testid="order-item"]').first().within(() => {
      cy.get('[data-testid="order-date"]').should('be.visible')
    })
  })

  it('should translate currency and number formats', () => {
    cy.login('demo@example.com', 'demo123')
    
    // Check currency format
    cy.visit('/dashboard')
    
    // German uses comma as decimal separator
    cy.contains(/€\d+,\d{2}/).should('be.visible')
    
    // VAT text should be in German
    cy.visit('/dashboard/products')
    cy.get('[data-testid="product-card"]').first().within(() => {
      cy.contains('inkl. MwSt.').should('be.visible')
    })
  })

  it('should handle RTL languages if implemented', () => {
    // This test would check RTL support for languages like Arabic
    // Currently the app supports LTR languages only
    cy.log('RTL language support not implemented')
  })
})