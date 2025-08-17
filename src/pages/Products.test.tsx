import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Products from './Products'
import { render } from '@/test/test-utils'
import { useAppStore } from '@/store/useAppStore'

// Mock the store
vi.mock('@/store/useAppStore')

// Mock child components
vi.mock('@/components/AppSidebar', () => ({
  AppSidebar: () => <div data-testid="app-sidebar">Sidebar</div>,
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

// Mock Lucide icons
vi.mock('lucide-react', () => ({
  Package: () => <span>Package Icon</span>,
  Search: () => <span>Search Icon</span>,
  Filter: () => <span>Filter Icon</span>,
  Download: () => <span>Download Icon</span>,
  ShoppingCart: () => <span>ShoppingCart Icon</span>,
  Heart: () => <span>Heart Icon</span>,
  Eye: () => <span>Eye Icon</span>,
  X: () => <span>X Icon</span>,
  MoreHorizontal: () => <span>MoreHorizontal Icon</span>,
}))

describe('Products Page', () => {
  const mockProducts = [
    {
      id: 1,
      name: 'Jamón Ibérico',
      description: 'Premium Spanish ham',
      price: 89.99,
      stock: 50,
      category: 'Ham',
      sku: 'HAM001',
      image: '/images/jamon.jpg',
      supplier: 'Iberico Delights',
      active: true,
    },
    {
      id: 2,
      name: 'Manchego Cheese',
      description: 'Aged sheep cheese',
      price: 24.99,
      stock: 100,
      category: 'Cheese',
      sku: 'CHE001',
      image: '/images/manchego.jpg',
      supplier: 'La Mancha Farms',
      active: true,
    },
    {
      id: 3,
      name: 'Extra Virgin Olive Oil',
      description: 'Cold pressed olive oil',
      price: 19.99,
      stock: 0,
      category: 'Oil',
      sku: 'OIL001',
      image: '/images/oil.jpg',
      supplier: 'Andalusia Oils',
      active: false,
    },
  ]

  const mockAddToCart = vi.fn()
  const mockAddToWishlist = vi.fn()
  const mockRemoveFromWishlist = vi.fn()
  const mockIsInWishlist = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    
    // Setup store mock
    vi.mocked(useAppStore).mockReturnValue({
      products: mockProducts,
      wishlist: [],
      addToCart: mockAddToCart,
      addToWishlist: mockAddToWishlist,
      removeFromWishlist: mockRemoveFromWishlist,
      isInWishlist: mockIsInWishlist,
    } as any)
    
    mockIsInWishlist.mockReturnValue(false)
  })

  it('renders products page with header', () => {
    render(<Products />)
    
    expect(screen.getByText('products')).toBeInTheDocument()
    expect(screen.getByText('productsDesc')).toBeInTheDocument()
  })

  it('displays product statistics', () => {
    render(<Products />)
    
    // Total products
    expect(screen.getByText('total')).toBeInTheDocument()
    expect(screen.getByText(mockProducts.length.toString())).toBeInTheDocument()
    
    // Active products
    expect(screen.getByText('active')).toBeInTheDocument()
    const activeCount = mockProducts.filter(p => p.active).length
    expect(screen.getByText(activeCount.toString())).toBeInTheDocument()
    
    // Low stock (< 10)
    expect(screen.getByText('lowStock')).toBeInTheDocument()
    
    // Out of stock
    expect(screen.getByText('outOfStock')).toBeInTheDocument()
    const outOfStockCount = mockProducts.filter(p => p.stock === 0).length
    expect(screen.getByText(outOfStockCount.toString())).toBeInTheDocument()
  })

  it('renders search and filter controls', () => {
    render(<Products />)
    
    expect(screen.getByPlaceholderText('searchProducts')).toBeInTheDocument()
    expect(screen.getByText('allCategories')).toBeInTheDocument()
    expect(screen.getByText('allStatus')).toBeInTheDocument()
    expect(screen.getByText('csvExport')).toBeInTheDocument()
  })

  it('displays all products', () => {
    render(<Products />)
    
    mockProducts.forEach(product => {
      expect(screen.getByText(product.name)).toBeInTheDocument()
      expect(screen.getByText(product.category)).toBeInTheDocument()
      expect(screen.getByText(`sku: ${product.sku}`)).toBeInTheDocument()
    })
  })

  it('filters products by search term', async () => {
    const user = userEvent.setup()
    render(<Products />)
    
    const searchInput = screen.getByPlaceholderText('searchProducts')
    await user.type(searchInput, 'Jamón')
    
    // Should show only matching product
    expect(screen.getByText('Jamón Ibérico')).toBeInTheDocument()
    expect(screen.queryByText('Manchego Cheese')).not.toBeInTheDocument()
    expect(screen.queryByText('Extra Virgin Olive Oil')).not.toBeInTheDocument()
  })

  it('filters products by category', async () => {
    const user = userEvent.setup()
    render(<Products />)
    
    // Open category dropdown
    const categoryButton = screen.getByText('allCategories')
    await user.click(categoryButton)
    
    // Select "Ham" category
    const hamOption = screen.getByText('Ham')
    await user.click(hamOption)
    
    // Should show only ham products
    expect(screen.getByText('Jamón Ibérico')).toBeInTheDocument()
    expect(screen.queryByText('Manchego Cheese')).not.toBeInTheDocument()
  })

  it('filters products by status', async () => {
    const user = userEvent.setup()
    render(<Products />)
    
    // Open status dropdown
    const statusButton = screen.getByText('allStatus')
    await user.click(statusButton)
    
    // Select "Out of Stock"
    const outOfStockOption = screen.getByText('outOfStock')
    await user.click(outOfStockOption)
    
    // Should show only out of stock products
    expect(screen.getByText('Extra Virgin Olive Oil')).toBeInTheDocument()
    expect(screen.queryByText('Jamón Ibérico')).not.toBeInTheDocument()
  })

  it('adds product to cart', async () => {
    const user = userEvent.setup()
    render(<Products />)
    
    // Find the first product card
    const productCard = screen.getByText('Jamón Ibérico').closest('[data-testid="product-card"]')!
    
    // Click buy button
    const buyButton = within(productCard).getByText('buy')
    await user.click(buyButton)
    
    expect(mockAddToCart).toHaveBeenCalledWith(1, 1)
  })

  it('toggles wishlist status', async () => {
    const user = userEvent.setup()
    render(<Products />)
    
    const productCard = screen.getByText('Jamón Ibérico').closest('[data-testid="product-card"]')!
    const wishlistButton = within(productCard).getByRole('button', { name: /wishlist/i })
    
    // Add to wishlist
    await user.click(wishlistButton)
    expect(mockAddToWishlist).toHaveBeenCalledWith(1)
    
    // Setup for remove from wishlist
    mockIsInWishlist.mockReturnValue(true)
    render(<Products />)
    
    // Remove from wishlist
    const updatedCard = screen.getByText('Jamón Ibérico').closest('[data-testid="product-card"]')!
    const updatedWishlistButton = within(updatedCard).getByRole('button', { name: /wishlist/i })
    await user.click(updatedWishlistButton)
    
    expect(mockRemoveFromWishlist).toHaveBeenCalledWith(1)
  })

  it('shows product details modal', async () => {
    const user = userEvent.setup()
    render(<Products />)
    
    const productCard = screen.getByText('Jamón Ibérico').closest('[data-testid="product-card"]')!
    const detailsButton = within(productCard).getByText('details')
    
    await user.click(detailsButton)
    
    // Check modal content
    const modal = screen.getByRole('dialog')
    expect(within(modal).getByText('productDetails')).toBeInTheDocument()
    expect(within(modal).getByText('Jamón Ibérico')).toBeInTheDocument()
    expect(within(modal).getByText('Premium Spanish ham')).toBeInTheDocument()
    expect(within(modal).getByText('HAM001')).toBeInTheDocument()
    expect(within(modal).getByText('Iberico Delights')).toBeInTheDocument()
  })

  it('closes product details modal', async () => {
    const user = userEvent.setup()
    render(<Products />)
    
    // Open modal
    const productCard = screen.getByText('Jamón Ibérico').closest('[data-testid="product-card"]')!
    const detailsButton = within(productCard).getByText('details')
    await user.click(detailsButton)
    
    // Close modal
    const closeButton = screen.getByRole('button', { name: /close/i })
    await user.click(closeButton)
    
    // Modal should be closed
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('disables buy button for out of stock products', () => {
    render(<Products />)
    
    const outOfStockCard = screen.getByText('Extra Virgin Olive Oil').closest('[data-testid="product-card"]')!
    const buyButton = within(outOfStockCard).getByText('buy')
    
    expect(buyButton).toBeDisabled()
  })

  it('shows inactive badge for inactive products', () => {
    render(<Products />)
    
    const inactiveCard = screen.getByText('Extra Virgin Olive Oil').closest('[data-testid="product-card"]')!
    expect(within(inactiveCard).getByText('inactive')).toBeInTheDocument()
  })

  it('exports products to CSV', async () => {
    const user = userEvent.setup()
    
    // Note: CSV export is tested in integration, just verify button exists
    render(<Products />)
    
    const exportButton = screen.getByText('csvExport')
    expect(exportButton).toBeInTheDocument()
    
    // Click should work without errors
    await user.click(exportButton)
  })

  it('shows empty state when no products match filters', async () => {
    const user = userEvent.setup()
    render(<Products />)
    
    // Search for non-existent product
    const searchInput = screen.getByPlaceholderText('searchProducts')
    await user.type(searchInput, 'NonExistentProduct')
    
    expect(screen.getByText('noProductsFound')).toBeInTheDocument()
    expect(screen.getByText('noProductsFoundDesc')).toBeInTheDocument()
  })

  it('handles multiple filters simultaneously', async () => {
    const user = userEvent.setup()
    render(<Products />)
    
    // Set category filter
    await user.click(screen.getByText('allCategories'))
    await user.click(screen.getByText('Ham'))
    
    // Set search filter
    const searchInput = screen.getByPlaceholderText('searchProducts')
    await user.type(searchInput, 'Ibérico')
    
    // Should show only products matching both filters
    expect(screen.getByText('Jamón Ibérico')).toBeInTheDocument()
    expect(screen.queryByText('Manchego Cheese')).not.toBeInTheDocument()
  })

  it('formats prices correctly with VAT', () => {
    render(<Products />)
    
    const productCard = screen.getByText('Jamón Ibérico').closest('[data-testid="product-card"]')!
    
    // Check net price
    expect(within(productCard).getByText('€89.99')).toBeInTheDocument()
    
    // Check gross price with VAT
    expect(within(productCard).getByText(/€107\.09.*inkl\. MwSt\./)).toBeInTheDocument()
  })
})