describe('Shopping Flow', () => {
  beforeEach(() => {
    cy.login('demo@example.com', 'demo123')
    cy.visit('/dashboard/products')
  })

  it('should display products page correctly', () => {
    // Check page header
    cy.contains('h1', 'Products').should('be.visible')
    cy.contains('Manage your gourmet assortment').should('be.visible')
    
    // Check stats cards
    cy.contains('Total').should('be.visible')
    cy.contains('Active').should('be.visible')
    cy.contains('Low Stock').should('be.visible')
    cy.contains('Out of Stock').should('be.visible')
    
    // Check search and filters
    cy.get('input[placeholder*="Search products"]').should('be.visible')
    cy.get('button').contains('All Categories').should('be.visible')
    cy.get('button').contains('All Status').should('be.visible')
  })

  it('should search for products', () => {
    // Type in search
    cy.get('input[placeholder*="Search products"]').type('Jamón')
    
    // Check that results are filtered
    cy.get('[data-testid="product-card"]').should('have.length.at.least', 1)
    cy.get('[data-testid="product-card"]').each(($card) => {
      cy.wrap($card).should('contain.text', 'Jamón')
    })
  })

  it('should filter products by category', () => {
    // Open category filter
    cy.get('button').contains('All Categories').click()
    
    // Select a category
    cy.get('[role="option"]').first().click()
    
    // Check that products are filtered
    cy.get('[data-testid="product-card"]').should('have.length.at.least', 1)
  })

  it('should add product to cart', () => {
    // Find first product and add to cart
    cy.get('[data-testid="product-card"]').first().within(() => {
      cy.get('button').contains('Buy').click()
    })
    
    // Check toast notification
    cy.get('[role="alert"]').should('be.visible')
    cy.contains('Added to Cart').should('be.visible')
    
    // Check cart badge updated
    cy.get('[data-testid="cart-badge"]').should('contain', '1')
  })

  it('should add product to wishlist', () => {
    // Find first product and add to wishlist
    cy.get('[data-testid="product-card"]').first().within(() => {
      cy.get('button[aria-label="Add to wishlist"]').click()
    })
    
    // Check toast notification
    cy.get('[role="alert"]').should('be.visible')
    cy.contains('Added to Wishlist').should('be.visible')
    
    // Navigate to wishlist
    cy.visit('/dashboard/wishlist')
    
    // Check product is in wishlist
    cy.get('[data-testid="wishlist-item"]').should('have.length.at.least', 1)
  })

  it('should view product details', () => {
    // Click on product details
    cy.get('[data-testid="product-card"]').first().within(() => {
      cy.get('button').contains('Details').click()
    })
    
    // Check modal opened
    cy.get('[role="dialog"]').should('be.visible')
    cy.contains('Product Details').should('be.visible')
    
    // Check product information
    cy.get('[role="dialog"]').within(() => {
      cy.contains('SKU').should('be.visible')
      cy.contains('Category').should('be.visible')
      cy.contains('Stock').should('be.visible')
      cy.contains('Supplier').should('be.visible')
      cy.contains('Description').should('be.visible')
    })
    
    // Close modal
    cy.get('[aria-label="Close"]').click()
    cy.get('[role="dialog"]').should('not.exist')
  })

  it('should manage cart items', () => {
    // Add multiple products
    cy.get('[data-testid="product-card"]').eq(0).within(() => {
      cy.get('button').contains('Buy').click()
    })
    cy.wait(500)
    
    cy.get('[data-testid="product-card"]').eq(1).within(() => {
      cy.get('button').contains('Buy').click()
    })
    
    // Open cart
    cy.get('[data-testid="cart-button"]').click()
    
    // Check cart contents
    cy.get('[role="dialog"]').within(() => {
      cy.contains('Cart').should('be.visible')
      cy.get('[data-testid="cart-item"]').should('have.length', 2)
      
      // Update quantity
      cy.get('[data-testid="cart-item"]').first().within(() => {
        cy.get('input[type="number"]').clear().type('3')
      })
      
      // Remove item
      cy.get('[data-testid="cart-item"]').last().within(() => {
        cy.get('button[aria-label="Remove"]').click()
      })
      
      // Check updated cart
      cy.get('[data-testid="cart-item"]').should('have.length', 1)
    })
  })

  it('should complete checkout process', () => {
    // Add product to cart
    cy.get('[data-testid="product-card"]').first().within(() => {
      cy.get('button').contains('Buy').click()
    })
    
    // Open cart and checkout
    cy.get('[data-testid="cart-button"]').click()
    cy.get('button').contains('Checkout').click()
    
    // Step 1: Contact Data (pre-filled)
    cy.get('[role="dialog"]').within(() => {
      cy.contains('Contact Data').should('be.visible')
      cy.get('button').contains('Next').click()
    })
    
    // Step 2: Delivery Address (pre-filled)
    cy.contains('Delivery Address').should('be.visible')
    cy.get('button').contains('Next').click()
    
    // Step 3: Payment Method
    cy.contains('Payment Method').should('be.visible')
    cy.get('[data-value="invoice"]').click()
    cy.get('button').contains('Next').click()
    
    // Step 4: Confirmation
    cy.contains('Confirmation').should('be.visible')
    cy.contains('Order Summary').should('be.visible')
    cy.get('button').contains('Complete Order').click()
    
    // Check success
    cy.get('[role="alert"]').should('be.visible')
    cy.contains('Order Successfully Placed').should('be.visible')
    
    // Modal should close
    cy.get('[role="dialog"]').should('not.exist')
    
    // Cart should be empty
    cy.get('[data-testid="cart-badge"]').should('not.exist')
  })

  it('should export products to CSV', () => {
    // Click CSV export button
    cy.get('button').contains('CSV Export').click()
    
    // Verify download (Cypress automatically handles downloads)
    // In a real test, you would verify the downloaded file
  })
})