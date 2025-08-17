describe('Authentication Flow', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('should display login page with all elements', () => {
    // Check page title
    cy.contains('h1', 'Gourmet B2B').should('be.visible')
    
    // Check login form elements
    cy.get('input[type="email"]').should('be.visible')
    cy.get('input[type="password"]').should('be.visible')
    cy.get('button[type="submit"]').should('contain', 'Login')
    
    // Check demo credentials
    cy.contains('Demo credentials').should('be.visible')
    cy.contains('demo@example.com').should('be.visible')
  })

  it('should show validation errors for empty fields', () => {
    cy.get('button[type="submit"]').click()
    
    // Check that form doesn't submit
    cy.url().should('eq', Cypress.config().baseUrl + '/')
  })

  it('should login successfully with valid credentials', () => {
    // Type credentials
    cy.get('input[type="email"]').type('demo@example.com')
    cy.get('input[type="password"]').type('demo123')
    
    // Submit form
    cy.get('button[type="submit"]').click()
    
    // Check loading state
    cy.get('button[type="submit"]').should('contain', 'Logging in')
    cy.get('button[type="submit"]').should('be.disabled')
    
    // Check successful redirect
    cy.url().should('include', '/dashboard')
    
    // Check dashboard elements
    cy.contains('Dashboard').should('be.visible')
    cy.contains('Total Revenue').should('be.visible')
  })

  it('should show error for invalid credentials', () => {
    cy.get('input[type="email"]').type('wrong@example.com')
    cy.get('input[type="password"]').type('wrongpassword')
    cy.get('button[type="submit"]').click()
    
    // Should show error toast
    cy.get('[role="alert"]').should('be.visible')
    cy.contains('Login Failed').should('be.visible')
    
    // Should stay on login page
    cy.url().should('eq', Cypress.config().baseUrl + '/')
  })

  it('should logout successfully', () => {
    // First login
    cy.login('demo@example.com', 'demo123')
    
    // Open user menu and logout
    cy.get('[aria-label="User menu"]').click()
    cy.contains('Logout').click()
    
    // Should redirect to login page
    cy.url().should('eq', Cypress.config().baseUrl + '/')
    cy.get('input[type="email"]').should('be.visible')
  })

  it('should persist login state on page refresh', () => {
    cy.login('demo@example.com', 'demo123')
    
    // Refresh page
    cy.reload()
    
    // Should still be on dashboard
    cy.url().should('include', '/dashboard')
    cy.contains('Dashboard').should('be.visible')
  })

  it('should redirect to login when accessing protected routes', () => {
    // Try to access dashboard without login
    cy.visit('/dashboard')
    
    // Should redirect to login
    cy.url().should('eq', Cypress.config().baseUrl + '/')
  })

  it('should fill demo credentials when clicking on them', () => {
    // Click on demo email
    cy.contains('demo@example.com').click()
    
    // Check if email field is filled
    cy.get('input[type="email"]').should('have.value', 'demo@example.com')
    
    // Click on demo password
    cy.contains('demo123').click()
    
    // Check if password field is filled
    cy.get('input[type="password"]').should('have.value', 'demo123')
  })
})