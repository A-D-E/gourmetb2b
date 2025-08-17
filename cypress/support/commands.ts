/// <reference types="cypress" />

// Custom commands for Ninox Nexus Shop E2E tests

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Login to the application
       * @param email - User email
       * @param password - User password
       */
      login(email: string, password: string): Chainable<void>
      
      /**
       * Logout from the application
       */
      logout(): Chainable<void>
      
      /**
       * Add a product to cart
       * @param productName - Name of the product to add
       * @param quantity - Quantity to add (default: 1)
       */
      addToCart(productName: string, quantity?: number): Chainable<void>
      
      /**
       * Complete checkout process
       * @param paymentMethod - Payment method to use
       */
      completeCheckout(paymentMethod: 'invoice' | 'advance' | 'card' | 'sepa'): Chainable<void>
      
      /**
       * Change language
       * @param language - Language code (de, en, es, fr)
       */
      changeLanguage(language: 'de' | 'en' | 'es' | 'fr'): Chainable<void>
      
      /**
       * Check if element is in viewport
       */
      isInViewport(): Chainable<boolean>
      
      /**
       * Wait for API request to complete
       * @param alias - Alias of the intercepted request
       */
      waitForApi(alias: string): Chainable<void>
    }
  }
}

// Login command
Cypress.Commands.add('login', (email: string, password: string) => {
  cy.visit('/')
  cy.get('input[type="email"]').type(email)
  cy.get('input[type="password"]').type(password)
  cy.get('button[type="submit"]').click()
  
  // Wait for navigation to dashboard
  cy.url().should('include', '/dashboard')
  cy.get('[data-testid="dashboard-header"]').should('be.visible')
})

// Logout command
Cypress.Commands.add('logout', () => {
  cy.get('[data-testid="user-menu"]').click()
  cy.get('[data-testid="logout-button"]').click()
  cy.url().should('eq', Cypress.config().baseUrl + '/')
})

// Add to cart command
Cypress.Commands.add('addToCart', (productName: string, quantity: number = 1) => {
  // Navigate to products page if not already there
  cy.url().then((url) => {
    if (!url.includes('/products')) {
      cy.visit('/dashboard/products')
    }
  })
  
  // Find the product and add to cart
  cy.contains('[data-testid="product-card"]', productName).within(() => {
    if (quantity > 1) {
      cy.get('input[type="number"]').clear().type(quantity.toString())
    }
    cy.get('[data-testid="add-to-cart-button"]').click()
  })
  
  // Verify toast notification
  cy.get('[data-testid="toast"]').should('contain', 'Added to Cart')
})

// Complete checkout command
Cypress.Commands.add('completeCheckout', (paymentMethod: string) => {
  // Open cart
  cy.get('[data-testid="cart-button"]').click()
  
  // Proceed to checkout
  cy.get('[data-testid="checkout-button"]').click()
  
  // Fill checkout form (assuming data is pre-filled from profile)
  // Step 1: Contact data (should be pre-filled, just verify)
  cy.get('[data-testid="company-input"]').should('not.be.empty')
  cy.get('[data-testid="next-button"]').click()
  
  // Step 2: Delivery address (should be pre-filled, just verify)
  cy.get('[data-testid="address-input"]').should('not.be.empty')
  cy.get('[data-testid="next-button"]').click()
  
  // Step 3: Payment method
  cy.get(`[data-testid="payment-${paymentMethod}"]`).click()
  cy.get('[data-testid="next-button"]').click()
  
  // Step 4: Confirmation
  cy.get('[data-testid="complete-order-button"]').click()
  
  // Verify order success
  cy.get('[data-testid="toast"]').should('contain', 'Order Successfully Placed')
})

// Change language command
Cypress.Commands.add('changeLanguage', (language: string) => {
  cy.visit('/dashboard/settings')
  cy.get('[data-testid="language-select"]').click()
  cy.get(`[data-testid="language-option-${language}"]`).click()
  cy.get('[data-testid="save-button"]').click()
  
  // Verify language change
  cy.get('[data-testid="toast"]').should('contain', 'Profile updated successfully')
})

// Check if element is in viewport
Cypress.Commands.add('isInViewport', { prevSubject: true }, (subject) => {
  const bottom = Cypress.$(cy.state('window')).height()
  const right = Cypress.$(cy.state('window')).width()
  const rect = subject[0].getBoundingClientRect()
  
  return cy.wrap(
    rect.top < bottom &&
    rect.bottom > 0 &&
    rect.left < right &&
    rect.right > 0
  )
})

// Wait for API request
Cypress.Commands.add('waitForApi', (alias: string) => {
  cy.intercept('GET', '**/api/**').as(alias)
  cy.wait(`@${alias}`)
})

export {}