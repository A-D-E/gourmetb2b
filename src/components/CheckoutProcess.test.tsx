import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CheckoutProcess from './CheckoutProcess'
import { render } from '@/test/test-utils'
import { useAppStore } from '@/store/useAppStore'

// Mock the store
vi.mock('@/store/useAppStore')

// Mock hooks
vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}))

// Mock dialog components
vi.mock('@/components/ui/dialog', () => ({
  Dialog: ({ children, open }: any) => open ? <div role="dialog">{children}</div> : null,
  DialogContent: ({ children }: any) => <div>{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <h2>{children}</h2>,
}))

describe('CheckoutProcess', () => {
  const mockUser = {
    id: '1',
    userShopId: 'MB123',
    name: 'John Doe',
    email: 'john@example.com',
    company: 'Test Company',
    phone: '+49 123 456789',
    address: {
      street: 'Test Street',
      houseNumber: '123',
      city: 'Berlin',
      zipCode: '10115',
      country: 'Germany',
    },
  }

  const mockCartItems = [
    {
      productId: 1,
      quantity: 2,
      product: {
        id: 1,
        name: 'Jamón Ibérico',
        price: 89.99,
        stock: 50,
        category: 'Ham',
        sku: 'HAM001',
      },
    },
    {
      productId: 2,
      quantity: 1,
      product: {
        id: 2,
        name: 'Manchego Cheese',
        price: 24.99,
        stock: 100,
        category: 'Cheese',
        sku: 'CHE001',
      },
    },
  ]

  const mockAddOrder = vi.fn()
  const mockClearCart = vi.fn()
  const mockOnClose = vi.fn()
  const mockOnOrderComplete = vi.fn()

  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    onOrderComplete: mockOnOrderComplete,
    cartItems: mockCartItems,
    totalAmount: 204.97,
    totalItems: 3,
  }

  beforeEach(() => {
    vi.clearAllMocks()
    
    vi.mocked(useAppStore).mockReturnValue({
      user: mockUser,
      addOrder: mockAddOrder,
      clearCart: mockClearCart,
    } as any)
  })

  it('renders checkout dialog when open', () => {
    render(<CheckoutProcess {...defaultProps} />)
    
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('checkout')).toBeInTheDocument()
  })

  it('does not render when closed', () => {
    render(<CheckoutProcess {...defaultProps} isOpen={false} />)
    
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('displays step indicators', () => {
    render(<CheckoutProcess {...defaultProps} />)
    
    expect(screen.getByText('contactData')).toBeInTheDocument()
    expect(screen.getByText('deliveryAddress')).toBeInTheDocument()
    expect(screen.getByText('paymentMethod')).toBeInTheDocument()
    expect(screen.getByText('confirmation')).toBeInTheDocument()
  })

  it('pre-fills contact data from user profile', () => {
    render(<CheckoutProcess {...defaultProps} />)
    
    expect(screen.getByDisplayValue('Test Company')).toBeInTheDocument()
    expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument()
    expect(screen.getByDisplayValue('john@example.com')).toBeInTheDocument()
    expect(screen.getByDisplayValue('+49 123 456789')).toBeInTheDocument()
  })

  it('navigates through checkout steps', async () => {
    const user = userEvent.setup()
    render(<CheckoutProcess {...defaultProps} />)
    
    // Step 1: Contact Data
    expect(screen.getByLabelText('companyName')).toBeInTheDocument()
    
    // Go to step 2
    const nextButton = screen.getByText('next')
    await user.click(nextButton)
    
    // Step 2: Delivery Address
    expect(screen.getByLabelText('address')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Test Street 123')).toBeInTheDocument()
    
    // Go to step 3
    await user.click(screen.getByText('next'))
    
    // Step 3: Payment Method
    expect(screen.getByText('Zahlungsart auswählen *')).toBeInTheDocument()
    
    // Select payment method
    const invoiceOption = screen.getByText('Kauf auf Rechnung')
    await user.click(invoiceOption)
    
    // Go to step 4
    await user.click(screen.getByText('next'))
    
    // Step 4: Confirmation
    expect(screen.getByText('Bestellzusammenfassung')).toBeInTheDocument()
    expect(screen.getByText('Jamón Ibérico x 2')).toBeInTheDocument()
    expect(screen.getByText('Manchego Cheese x 1')).toBeInTheDocument()
  })

  it('validates required fields', async () => {
    const user = userEvent.setup()
    render(<CheckoutProcess {...defaultProps} />)
    
    // Clear a required field
    const companyInput = screen.getByLabelText('companyName')
    await user.clear(companyInput)
    
    // Try to go to next step
    const nextButton = screen.getByText('next')
    await user.click(nextButton)
    
    // Should show validation error (toast mocked)
    expect(screen.getByText('contactData')).toBeInTheDocument() // Still on step 1
  })

  it('goes back to previous step', async () => {
    const user = userEvent.setup()
    render(<CheckoutProcess {...defaultProps} />)
    
    // Go to step 2
    await user.click(screen.getByText('next'))
    
    // Go back to step 1
    const backButton = screen.getByText('back')
    await user.click(backButton)
    
    // Should be on step 1
    expect(screen.getByLabelText('companyName')).toBeInTheDocument()
  })

  it('completes order successfully', async () => {
    const user = userEvent.setup()
    render(<CheckoutProcess {...defaultProps} />)
    
    // Navigate through all steps
    await user.click(screen.getByText('next')) // To step 2
    await user.click(screen.getByText('next')) // To step 3
    
    // Select payment method
    await user.click(screen.getByText('Kauf auf Rechnung'))
    await user.click(screen.getByText('next')) // To step 4
    
    // Complete order
    const completeButton = screen.getByText('completeOrder')
    await user.click(completeButton)
    
    await waitFor(() => {
      expect(mockAddOrder).toHaveBeenCalledWith(expect.objectContaining({
        customer: 'Test Company',
        customerEmail: 'john@example.com',
        amount: 204.97,
        status: 'pending',
        items: 3,
        products: ['Jamón Ibérico', 'Manchego Cheese'],
      }))
      expect(mockClearCart).toHaveBeenCalled()
      expect(mockOnClose).toHaveBeenCalled()
      expect(mockOnOrderComplete).toHaveBeenCalled()
    })
  })

  it('displays login prompt when user not logged in', () => {
    vi.mocked(useAppStore).mockReturnValue({
      user: null,
      addOrder: mockAddOrder,
      clearCart: mockClearCart,
    } as any)
    
    render(<CheckoutProcess {...defaultProps} />)
    
    expect(screen.getByText('loginRequired')).toBeInTheDocument()
    expect(screen.getByText('loginRequiredDesc')).toBeInTheDocument()
    expect(screen.getByText('goToLogin')).toBeInTheDocument()
  })

  it('calculates and displays VAT correctly', () => {
    render(<CheckoutProcess {...defaultProps} />)
    
    // Navigate to confirmation step
    const user = userEvent.setup()
    
    // Quick navigation through steps
    user.click(screen.getByText('next'))
    user.click(screen.getByText('next'))
    user.click(screen.getByText('Kauf auf Rechnung'))
    user.click(screen.getByText('next'))
    
    waitFor(() => {
      // Check VAT calculations
      expect(screen.getByText(/Netto:/)).toBeInTheDocument()
      expect(screen.getByText(/MwSt\. \(19%\):/)).toBeInTheDocument()
      expect(screen.getByText(/Gesamtsumme:/)).toBeInTheDocument()
      expect(screen.getByText('€204.97')).toBeInTheDocument()
    })
  })

  it('updates form data', async () => {
    const user = userEvent.setup()
    render(<CheckoutProcess {...defaultProps} />)
    
    // Update contact person
    const contactInput = screen.getByLabelText('contactPerson')
    await user.clear(contactInput)
    await user.type(contactInput, 'Jane Smith')
    
    // Go to next step and back
    await user.click(screen.getByText('next'))
    await user.click(screen.getByText('back'))
    
    // Data should persist
    expect(screen.getByDisplayValue('Jane Smith')).toBeInTheDocument()
  })

  it('selects different payment methods', async () => {
    const user = userEvent.setup()
    render(<CheckoutProcess {...defaultProps} />)
    
    // Navigate to payment step
    await user.click(screen.getByText('next'))
    await user.click(screen.getByText('next'))
    
    // Check all payment options
    expect(screen.getByText('Kauf auf Rechnung')).toBeInTheDocument()
    expect(screen.getByText('Vorkasse')).toBeInTheDocument()
    expect(screen.getByText('Kreditkarte')).toBeInTheDocument()
    expect(screen.getByText('SEPA-Lastschrift')).toBeInTheDocument()
    
    // Select credit card
    await user.click(screen.getByText('Kreditkarte'))
    
    // Go to confirmation
    await user.click(screen.getByText('next'))
    
    // Should show selected payment method
    expect(screen.getByText('Zahlungsart:')).toBeInTheDocument()
  })

  it('displays order summary with correct totals', async () => {
    const user = userEvent.setup()
    render(<CheckoutProcess {...defaultProps} />)
    
    // Navigate to confirmation
    await user.click(screen.getByText('next'))
    await user.click(screen.getByText('next'))
    await user.click(screen.getByText('Kauf auf Rechnung'))
    await user.click(screen.getByText('next'))
    
    // Check order summary
    const summary = screen.getByText('Bestellzusammenfassung').closest('div')!
    
    expect(within(summary).getByText('Jamón Ibérico x 2')).toBeInTheDocument()
    expect(within(summary).getByText('Manchego Cheese x 1')).toBeInTheDocument()
    
    // Check totals
    expect(screen.getByText(/€172\.24/)).toBeInTheDocument() // Net amount
    expect(screen.getByText(/€32\.73/)).toBeInTheDocument() // VAT
    expect(screen.getByText(/€204\.97/)).toBeInTheDocument() // Total
  })

  it('handles country selection', async () => {
    const user = userEvent.setup()
    render(<CheckoutProcess {...defaultProps} />)
    
    // Go to address step
    await user.click(screen.getByText('next'))
    
    // Open country dropdown
    const countrySelect = screen.getByText('countryGermany')
    await user.click(countrySelect)
    
    // Select France
    const franceOption = screen.getByText('countryFrance')
    await user.click(franceOption)
    
    // Continue to confirmation
    await user.click(screen.getByText('next'))
    await user.click(screen.getByText('Kauf auf Rechnung'))
    await user.click(screen.getByText('next'))
    
    // Should show France in delivery address
    expect(screen.getByText('France')).toBeInTheDocument()
  })

  it('resets form after order completion', async () => {
    const user = userEvent.setup()
    render(<CheckoutProcess {...defaultProps} />)
    
    // Complete order
    await user.click(screen.getByText('next'))
    await user.click(screen.getByText('next'))
    await user.click(screen.getByText('Kauf auf Rechnung'))
    await user.click(screen.getByText('next'))
    await user.click(screen.getByText('completeOrder'))
    
    // Re-render with new props
    const { rerender } = render(<CheckoutProcess {...defaultProps} />)
    rerender(<CheckoutProcess {...defaultProps} isOpen={true} />)
    
    // Should be back at step 1 with original data
    waitFor(() => {
      expect(screen.getByDisplayValue('Test Company')).toBeInTheDocument()
    })
  })
})