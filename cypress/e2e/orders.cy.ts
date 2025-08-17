describe('Order Management', () => {
  beforeEach(() => {
    cy.login('demo@example.com', 'demo123')
    
    // Create some test orders first
    cy.visit('/dashboard/products')
    
    // Add products and complete order
    cy.get('[data-testid="product-card"]').first().within(() => {
      cy.get('button').contains('Buy').click()
    })
    
    cy.get('[data-testid="cart-button"]').click()
    cy.get('button').contains('Checkout').click()
    
    // Complete checkout quickly
    cy.get('button').contains('Next').click() // Contact
    cy.get('button').contains('Next').click() // Address
    cy.get('[data-value="invoice"]').click()
    cy.get('button').contains('Next').click() // Payment
    cy.get('button').contains('Complete Order').click() // Confirm
    
    cy.wait(1000)
    cy.visit('/dashboard/orders')
  })

  it('should display orders page correctly', () => {
    // Check page header
    cy.contains('h1', 'Orders').should('be.visible')
    cy.contains('Manage your B2B orders').should('be.visible')
    
    // Check stats cards
    cy.contains('Total').should('be.visible')
    cy.contains('Pending').should('be.visible')
    cy.contains('Processing').should('be.visible')
    cy.contains('Delivered').should('be.visible')
    
    // Check filters
    cy.get('input[placeholder*="Search by customer"]').should('be.visible')
    cy.contains('Filter Status').should('be.visible')
    cy.get('button').contains('CSV Export').should('be.visible')
  })

  it('should display order list with details', () => {
    // Check order exists
    cy.get('[data-testid="order-item"]').should('have.length.at.least', 1)
    
    // Check order details
    cy.get('[data-testid="order-item"]').first().within(() => {
      // Should show order ID
      cy.contains(/ORD-\d+/).should('be.visible')
      
      // Should show customer info
      cy.contains('Company').should('be.visible')
      
      // Should show status badge
      cy.get('[data-testid="status-badge"]').should('be.visible')
      
      // Should show amount
      cy.contains('€').should('be.visible')
      
      // Should show date
      cy.contains(/\d{1,2}\.\d{1,2}\.\d{4}/).should('be.visible')
      
      // Should show action buttons
      cy.get('button').contains('Details').should('be.visible')
      cy.get('button').contains('Reorder').should('be.visible')
    })
  })

  it('should search orders', () => {
    // Search by order ID
    cy.get('[data-testid="order-item"]').first().within(() => {
      cy.get('[data-testid="order-id"]').invoke('text').then((orderId) => {
        cy.get('input[placeholder*="Search by customer"]').type(orderId)
      })
    })
    
    // Should filter results
    cy.get('[data-testid="order-item"]').should('have.length', 1)
    
    // Clear search
    cy.get('input[placeholder*="Search by customer"]').clear()
    cy.get('[data-testid="order-item"]').should('have.length.at.least', 1)
  })

  it('should filter orders by status', () => {
    // Open status filter
    cy.contains('Filter Status').click()
    
    // Select pending status
    cy.get('[role="option"]').contains('Pending').click()
    
    // Check filtered results
    cy.get('[data-testid="order-item"]').each(($item) => {
      cy.wrap($item).find('[data-testid="status-badge"]').should('contain', 'Pending')
    })
  })

  it('should view order details', () => {
    // Click details button
    cy.get('[data-testid="order-item"]').first().within(() => {
      cy.get('button').contains('Details').click()
    })
    
    // Check modal opened
    cy.get('[role="dialog"]').should('be.visible')
    cy.contains('Order Details').should('be.visible')
    
    // Check order information sections
    cy.get('[role="dialog"]').within(() => {
      // Order info
      cy.contains('Order Information').should('be.visible')
      cy.contains('Order Number').should('be.visible')
      cy.contains('Status').should('be.visible')
      cy.contains('Date').should('be.visible')
      
      // Customer info
      cy.contains('Customer Info').should('be.visible')
      cy.contains('Company').should('be.visible')
      cy.contains('E-Mail').should('be.visible')
      
      // Shipping address
      cy.contains('Shipping Address').should('be.visible')
      
      // Products list
      cy.contains('Products').should('be.visible')
      
      // Export buttons
      cy.get('button').contains('PDF Export').should('be.visible')
      cy.get('button').contains('Invoice').should('be.visible')
    })
    
    // Close modal
    cy.get('[aria-label="Close"]').click()
    cy.get('[role="dialog"]').should('not.exist')
  })

  it('should reorder from previous order', () => {
    // Click reorder button
    cy.get('[data-testid="order-item"]').first().within(() => {
      cy.get('button').contains('Reorder').click()
    })
    
    // Should open checkout with products
    cy.get('[role="dialog"]').should('be.visible')
    cy.contains('Checkout').should('be.visible')
    
    // Complete reorder
    cy.get('button').contains('Next').click() // Contact
    cy.get('button').contains('Next').click() // Address
    cy.get('[data-value="invoice"]').click()
    cy.get('button').contains('Next').click() // Payment
    cy.get('button').contains('Complete Order').click() // Confirm
    
    // Check success
    cy.get('[role="alert"]').should('be.visible')
    cy.contains('Order Successfully Placed').should('be.visible')
  })

  it('should cancel pending order', () => {
    // Find pending order
    cy.get('[data-testid="order-item"]').each(($item) => {
      if ($item.find('[data-testid="status-badge"]:contains("Pending")').length > 0) {
        cy.wrap($item).within(() => {
          cy.get('button').contains('Cancel').click()
        })
        return false
      }
    })
    
    // Check success message
    cy.get('[role="alert"]').should('be.visible')
    cy.contains('Order Cancelled').should('be.visible')
    
    // Check status changed to cancelled
    cy.get('[data-testid="status-badge"]').contains('Cancelled').should('be.visible')
  })

  it('should export order details as PDF', () => {
    // Open order details
    cy.get('[data-testid="order-item"]').first().within(() => {
      cy.get('button').contains('Details').click()
    })
    
    // Click PDF export
    cy.get('[role="dialog"]').within(() => {
      cy.get('button').contains('PDF Export').click()
    })
    
    // Check success message
    cy.get('[role="alert"]').should('be.visible')
    cy.contains('PDF exported').should('be.visible')
  })

  it('should download invoice', () => {
    // Open order details
    cy.get('[data-testid="order-item"]').first().within(() => {
      cy.get('button').contains('Details').click()
    })
    
    // Click invoice button
    cy.get('[role="dialog"]').within(() => {
      cy.get('button').contains('Invoice').click()
    })
    
    // Check success message
    cy.get('[role="alert"]').should('be.visible')
    cy.contains('Invoice downloaded').should('be.visible')
  })

  it('should export all orders to CSV', () => {
    // Click CSV export button
    cy.get('button').contains('CSV Export').click()
    
    // Verify download started (Cypress handles downloads automatically)
    // In real test, you would verify the downloaded file
  })

  it('should show empty state when no orders match filter', () => {
    // Search for non-existent order
    cy.get('input[placeholder*="Search by customer"]').type('NonExistentOrder123')
    
    // Check empty state
    cy.contains('No orders found').should('be.visible')
    cy.contains('No orders found matching your filter criteria').should('be.visible')
  })

  it('should handle pagination if many orders exist', () => {
    // This test would check pagination controls if implemented
    // For now, just verify the order list scrolls if needed
    cy.get('[data-testid="order-list"]').scrollTo('bottom')
  })
})