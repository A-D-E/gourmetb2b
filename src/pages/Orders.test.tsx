import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Orders from './Orders'
import { render } from '@/test/test-utils'
import { useAppStore } from '@/store/useAppStore'
import * as pdfExport from '@/lib/pdf-export'
import * as csvExport from '@/lib/csv-export'

// Mock the store
vi.mock('@/store/useAppStore')

// Mock export functions
vi.mock('@/lib/pdf-export', () => ({
  generateOrderDetails: vi.fn(),
  generateOrderInvoice: vi.fn(),
}))

vi.mock('@/lib/csv-export', () => ({
  exportOrdersToCSV: vi.fn(),
}))

// Mock child components
vi.mock('@/components/AppSidebar', () => ({
  AppSidebar: () => <div data-testid="app-sidebar">Sidebar</div>,
}))

vi.mock('@/components/CheckoutProcess', () => ({
  default: ({ isOpen, onClose, onOrderComplete, cartItems, totalAmount, totalItems }: any) => 
    isOpen ? (
      <div data-testid="checkout-process">
        <button onClick={() => { onOrderComplete(); onClose(); }}>Complete Order</button>
        <div>Total: {totalAmount}</div>
        <div>Items: {totalItems}</div>
      </div>
    ) : null,
}))

vi.mock('@/components/ui/sidebar', () => ({
  SidebarProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SidebarInset: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SidebarTrigger: () => <button>Toggle Sidebar</button>,
}))

vi.mock('@/components/ui/dialog', () => ({
  Dialog: ({ children, open }: any) => open ? <div role="dialog">{children}</div> : null,
  DialogContent: ({ children }: any) => <div>{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <h2>{children}</h2>,
}))

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}))

describe('Orders Page', () => {
  const mockOrders = [
    {
      id: 'ORD-001',
      customer: 'Test Company 1',
      customerEmail: 'test1@example.com',
      amount: 150.50,
      status: 'pending' as const,
      date: '15.01.2024',
      items: 3,
      products: ['Product 1', 'Product 2', 'Product 3'],
      contactPerson: 'John Doe',
      phone: '+49 123 456789',
      deliveryAddress: {
        street: 'Test Street',
        houseNumber: '123',
        zipCode: '12345',
        city: 'Berlin',
        country: 'Germany',
      },
      paymentMethod: 'invoice',
    },
    {
      id: 'ORD-002',
      customer: 'Test Company 2',
      customerEmail: 'test2@example.com',
      amount: 250.00,
      status: 'processing' as const,
      date: '14.01.2024',
      items: 2,
      products: ['Product 4', 'Product 5'],
    },
    {
      id: 'ORD-003',
      customer: 'Test Company 3',
      customerEmail: 'test3@example.com',
      amount: 100.00,
      status: 'delivered' as const,
      date: '10.01.2024',
      items: 1,
      products: ['Product 6'],
    },
    {
      id: 'ORD-004',
      customer: 'Test Company 4',
      customerEmail: 'test4@example.com',
      amount: 50.00,
      status: 'cancelled' as const,
      date: '09.01.2024',
      items: 1,
      products: ['Product 7'],
    },
  ]

  const mockProducts = [
    { id: 1, name: 'Product 1', price: 50, stock: 100, category: 'Cat1', sku: 'SKU1' },
    { id: 2, name: 'Product 2', price: 50, stock: 100, category: 'Cat1', sku: 'SKU2' },
    { id: 3, name: 'Product 3', price: 50, stock: 100, category: 'Cat1', sku: 'SKU3' },
    { id: 4, name: 'Product 4', price: 125, stock: 100, category: 'Cat2', sku: 'SKU4' },
    { id: 5, name: 'Product 5', price: 125, stock: 100, category: 'Cat2', sku: 'SKU5' },
    { id: 6, name: 'Product 6', price: 100, stock: 100, category: 'Cat3', sku: 'SKU6' },
    { id: 7, name: 'Product 7', price: 50, stock: 100, category: 'Cat3', sku: 'SKU7' },
  ]

  const mockUpdateOrderStatus = vi.fn()
  const mockAddToCart = vi.fn()
  const mockCancelOrder = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    
    vi.mocked(useAppStore).mockReturnValue({
      orders: mockOrders,
      products: mockProducts,
      updateOrderStatus: mockUpdateOrderStatus,
      addToCart: mockAddToCart,
      cancelOrder: mockCancelOrder,
    } as any)
  })

  it('renders orders page with header', () => {
    render(<Orders />)
    
    expect(screen.getByText('orders')).toBeInTheDocument()
  })

  it('displays order statistics', () => {
    render(<Orders />)
    
    // Total orders
    expect(screen.getByText('total')).toBeInTheDocument()
    expect(screen.getByText(mockOrders.length.toString())).toBeInTheDocument()
    
    // Status counts
    expect(screen.getByText('pending')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument() // 1 pending
    
    expect(screen.getByText('processing')).toBeInTheDocument()
    
    expect(screen.getByText('delivered')).toBeInTheDocument()
  })

  it('renders search and filter controls', () => {
    render(<Orders />)
    
    expect(screen.getByPlaceholderText('searchOrdersPlaceholder')).toBeInTheDocument()
    expect(screen.getByText('filterStatusPlaceholder')).toBeInTheDocument()
    expect(screen.getByText('csvExport')).toBeInTheDocument()
  })

  it('displays all orders', () => {
    render(<Orders />)
    
    mockOrders.forEach(order => {
      expect(screen.getByText(order.customer)).toBeInTheDocument()
      expect(screen.getByText(order.customerEmail)).toBeInTheDocument()
      expect(screen.getByText(order.id)).toBeInTheDocument()
      expect(screen.getByText(order.date)).toBeInTheDocument()
    })
  })

  it('filters orders by search term', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    
    const searchInput = screen.getByPlaceholderText('searchOrdersPlaceholder')
    await user.type(searchInput, 'ORD-001')
    
    // Should show only matching order
    expect(screen.getByText('ORD-001')).toBeInTheDocument()
    expect(screen.queryByText('ORD-002')).not.toBeInTheDocument()
  })

  it('filters orders by customer name', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    
    const searchInput = screen.getByPlaceholderText('searchOrdersPlaceholder')
    await user.type(searchInput, 'Test Company 1')
    
    expect(screen.getByText('Test Company 1')).toBeInTheDocument()
    expect(screen.queryByText('Test Company 2')).not.toBeInTheDocument()
  })

  it('filters orders by status', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    
    const statusFilter = screen.getByText('filterStatusPlaceholder')
    await user.click(statusFilter)
    
    const pendingOption = screen.getByText('pending')
    await user.click(pendingOption)
    
    // Should show only pending orders
    expect(screen.getByText('ORD-001')).toBeInTheDocument()
    expect(screen.queryByText('ORD-002')).not.toBeInTheDocument()
    expect(screen.queryByText('ORD-003')).not.toBeInTheDocument()
  })

  it('opens order details modal', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    
    const detailsButton = screen.getAllByText('details')[0]
    await user.click(detailsButton)
    
    const modal = screen.getByRole('dialog')
    expect(within(modal).getByText('orderDetails')).toBeInTheDocument()
    expect(within(modal).getByText('ORD-001')).toBeInTheDocument()
    expect(within(modal).getByText('Test Company 1')).toBeInTheDocument()
    expect(within(modal).getByText('customerInfo')).toBeInTheDocument()
    expect(within(modal).getByText('shippingAddress')).toBeInTheDocument()
  })

  it('handles reorder functionality', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    
    const reorderButton = screen.getAllByText('reorder')[0]
    await user.click(reorderButton)
    
    // Should open checkout with products
    expect(screen.getByTestId('checkout-process')).toBeInTheDocument()
    expect(screen.getByText('Total: 150')).toBeInTheDocument()
    expect(screen.getByText('Items: 3')).toBeInTheDocument()
  })

  it('disables reorder for cancelled orders', () => {
    render(<Orders />)
    
    const cancelledOrder = screen.getByText('ORD-004').closest('div')!
    const reorderButton = within(cancelledOrder).getByText('reorder')
    
    expect(reorderButton).toBeDisabled()
  })

  it('cancels order', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    
    const pendingOrder = screen.getByText('ORD-001').closest('div')!
    const cancelButton = within(pendingOrder).getByText('cancelOrder')
    
    await user.click(cancelButton)
    
    await waitFor(() => {
      expect(mockCancelOrder).toHaveBeenCalledWith('ORD-001')
    })
  })

  it('hides cancel button for delivered orders', () => {
    render(<Orders />)
    
    const deliveredOrder = screen.getByText('ORD-003').closest('div')!
    expect(within(deliveredOrder).queryByText('cancelOrder')).not.toBeInTheDocument()
  })

  it('exports order details as PDF', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    
    // Open order details
    const detailsButton = screen.getAllByText('details')[0]
    await user.click(detailsButton)
    
    // Click PDF export
    const pdfButton = screen.getByText('pdfExport')
    await user.click(pdfButton)
    
    expect(pdfExport.generateOrderDetails).toHaveBeenCalledWith(mockOrders[0], mockProducts)
  })

  it('downloads order invoice', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    
    // Open order details
    const detailsButton = screen.getAllByText('details')[0]
    await user.click(detailsButton)
    
    // Click invoice button
    const invoiceButton = screen.getByText('invoice')
    await user.click(invoiceButton)
    
    expect(pdfExport.generateOrderInvoice).toHaveBeenCalledWith(mockOrders[0], mockProducts)
  })

  it('exports all orders to CSV', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    
    const exportButton = screen.getByText('csvExport')
    await user.click(exportButton)
    
    expect(csvExport.exportOrdersToCSV).toHaveBeenCalledWith(mockOrders)
  })

  it('shows empty state when no orders', () => {
    vi.mocked(useAppStore).mockReturnValue({
      orders: [],
      products: mockProducts,
      updateOrderStatus: mockUpdateOrderStatus,
      addToCart: mockAddToCart,
      cancelOrder: mockCancelOrder,
    } as any)
    
    render(<Orders />)
    
    expect(screen.getByText('noOrdersFound')).toBeInTheDocument()
    expect(screen.getByText('noOrdersFoundDesc')).toBeInTheDocument()
  })

  it('displays correct status colors', () => {
    render(<Orders />)
    
    // Check status badges have correct styling
    const pendingBadge = screen.getByText('ORD-001').closest('div')?.querySelector('[class*="yellow"]')
    expect(pendingBadge).toBeInTheDocument()
    
    const processingBadge = screen.getByText('ORD-002').closest('div')?.querySelector('[class*="blue"]')
    expect(processingBadge).toBeInTheDocument()
    
    const deliveredBadge = screen.getByText('ORD-003').closest('div')?.querySelector('[class*="green"]')
    expect(deliveredBadge).toBeInTheDocument()
    
    const cancelledBadge = screen.getByText('ORD-004').closest('div')?.querySelector('[class*="red"]')
    expect(cancelledBadge).toBeInTheDocument()
  })

  it('handles reorder when products not found', async () => {
    const user = userEvent.setup()
    
    // Mock with empty products
    vi.mocked(useAppStore).mockReturnValue({
      orders: mockOrders,
      products: [],
      updateOrderStatus: mockUpdateOrderStatus,
      addToCart: mockAddToCart,
      cancelOrder: mockCancelOrder,
    } as any)
    
    render(<Orders />)
    
    const reorderButton = screen.getAllByText('reorder')[0]
    await user.click(reorderButton)
    
    // Should show error toast (mocked)
    expect(screen.queryByTestId('checkout-process')).not.toBeInTheDocument()
  })

  it('formats order amounts correctly', () => {
    render(<Orders />)
    
    // Check VAT formatting
    mockOrders.forEach(order => {
      const orderElement = screen.getByText(order.id).closest('div')!
      expect(within(orderElement).getByText(`€${order.amount.toFixed(2)}`)).toBeInTheDocument()
    })
  })

  it('closes order details modal', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    
    // Open modal
    const detailsButton = screen.getAllByText('details')[0]
    await user.click(detailsButton)
    
    // Close modal
    const closeButton = screen.getByRole('button', { name: /close/i })
    await user.click(closeButton)
    
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })
})