describe('Settings Management', () => {
  beforeEach(() => {
    cy.login('demo@example.com', 'demo123')
    cy.visit('/dashboard/settings')
  })

  it('should display settings page with all tabs', () => {
    // Check page header
    cy.contains('h1', 'Settings').should('be.visible')
    cy.contains('Manage your account and preferences').should('be.visible')
    
    // Check tabs
    cy.contains('Profile').should('be.visible')
    cy.contains('Company').should('be.visible')
    cy.contains('Security').should('be.visible')
  })

  it('should update profile information', () => {
    // Click on Profile tab
    cy.contains('Profile').click()
    
    // Update fields
    cy.get('input[name="firstname"]').clear().type('Updated')
    cy.get('input[name="lastname"]').clear().type('User')
    cy.get('input[name="phone"]').clear().type('+49 123 456 7890')
    cy.get('input[name="website"]').clear().type('https://updated-website.com')
    
    // Save changes
    cy.get('button').contains('Save').click()
    
    // Check success message
    cy.get('[role="alert"]').should('be.visible')
    cy.contains('Profile updated successfully').should('be.visible')
    
    // Reload page and verify changes persist
    cy.reload()
    cy.get('input[name="firstname"]').should('have.value', 'Updated')
    cy.get('input[name="lastname"]').should('have.value', 'User')
  })

  it('should update company information', () => {
    // Click on Company tab
    cy.contains('Company').click()
    
    // Update fields
    cy.get('input[name="company"]').clear().type('Updated Company GmbH')
    cy.get('input[name="address"]').clear().type('Neue Straße 123')
    cy.get('input[name="city"]').clear().type('Berlin')
    cy.get('input[name="zipCode"]').clear().type('10115')
    cy.get('input[name="taxId"]').clear().type('DE987654321')
    
    // Select country
    cy.get('[data-testid="country-select"]').click()
    cy.get('[role="option"]').contains('Germany').click()
    
    // Save changes
    cy.get('button').contains('Save').click()
    
    // Check success message
    cy.get('[role="alert"]').should('be.visible')
    cy.contains('Company information updated successfully').should('be.visible')
  })

  it('should change language', () => {
    // Get current language
    cy.get('[data-testid="language-select"]').should('contain', 'German')
    
    // Change to English
    cy.get('[data-testid="language-select"]').click()
    cy.get('[role="option"]').contains('English').click()
    
    // Save changes
    cy.get('button').contains('Save').click()
    
    // Check success message
    cy.get('[role="alert"]').should('be.visible')
    
    // Verify UI language changed
    cy.reload()
    cy.contains('Settings').should('be.visible') // Should now be in English
  })

  it('should reset password', () => {
    // Click on Security tab
    cy.contains('Security').click()
    
    // Click reset password button
    cy.get('button').contains('Reset Password').click()
    
    // Should see email sent message
    cy.contains('A 6-digit code has been sent to your email').should('be.visible')
    
    // Enter OTP (mock)
    cy.get('input[data-input-otp-idx="0"]').type('1')
    cy.get('input[data-input-otp-idx="1"]').type('2')
    cy.get('input[data-input-otp-idx="2"]').type('3')
    cy.get('input[data-input-otp-idx="3"]').type('4')
    cy.get('input[data-input-otp-idx="4"]').type('5')
    cy.get('input[data-input-otp-idx="5"]').type('6')
    
    // Continue
    cy.get('button').contains('Continue').click()
    
    // Enter new password
    cy.get('input[placeholder="New password"]').type('NewPassword123!')
    cy.get('input[placeholder="Confirm new password"]').type('NewPassword123!')
    
    // Check password strength indicator
    cy.contains('8 characters').should('have.class', 'text-green-600')
    cy.contains('1 uppercase letter').should('have.class', 'text-green-600')
    cy.contains('1 lowercase letter').should('have.class', 'text-green-600')
    cy.contains('1 number').should('have.class', 'text-green-600')
    cy.contains('1 special character').should('have.class', 'text-green-600')
    
    // Reset password
    cy.get('button').contains('Reset Password').click()
    
    // Check success message
    cy.get('[role="alert"]').should('be.visible')
    cy.contains('Your password has been reset successfully').should('be.visible')
  })

  it('should validate required fields', () => {
    // Clear a required field
    cy.get('input[name="firstname"]').clear()
    
    // Try to save
    cy.get('button').contains('Save').click()
    
    // Should show validation error
    cy.get('[role="alert"]').should('be.visible')
    cy.contains('Update failed').should('be.visible')
  })

  it('should show current session information', () => {
    // Click on Security tab
    cy.contains('Security').click()
    
    // Check session info
    cy.contains('Current Session').should('be.visible')
    cy.contains('Last activity').should('be.visible')
    
    // Should show current date/time
    const today = new Date().toLocaleDateString()
    cy.contains(today).should('be.visible')
  })

  it('should handle API errors gracefully', () => {
    // Intercept API call and force error
    cy.intercept('PATCH', '**/api/data/users_shop/*', {
      statusCode: 500,
      body: { error: 'Server error' }
    }).as('updateUser')
    
    // Try to update profile
    cy.get('input[name="firstname"]').clear().type('Test')
    cy.get('button').contains('Save').click()
    
    // Wait for API call
    cy.wait('@updateUser')
    
    // Should show error message
    cy.get('[role="alert"]').should('be.visible')
    cy.contains('Update failed').should('be.visible')
  })
})