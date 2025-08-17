// ***********************************************************
// This file is processed and loaded automatically before test files.
// ***********************************************************

import './commands'

// Cypress configuration
Cypress.on('uncaught:exception', (err, runnable) => {
  // Returning false here prevents Cypress from failing the test
  // on uncaught exceptions from the application
  return false
})

// Before each test
beforeEach(() => {
  // Clear localStorage and cookies
  cy.clearLocalStorage()
  cy.clearCookies()
  
  // Set default viewport
  cy.viewport(1280, 720)
})

// After each test
afterEach(() => {
  // Take screenshot on failure
  if (Cypress.currentTest.state === 'failed') {
    cy.screenshot(`${Cypress.currentTest.titlePath.join(' - ')} - failed`)
  }
})