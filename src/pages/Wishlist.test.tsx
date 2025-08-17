import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Wishlist from './Wishlist'
import { render } from '@/test/test-utils'
import { useAppStore } from '@/store/useAppStore'
import * as pdfExport from '@/lib/pdf-export'

// Mock the store
vi.mock('@/store/useAppStore')

// Mock PDF export
vi.mock('@/lib/pdf-export', () => ({
  generateWishlistPDF: vi.fn(),
}))

// Mock child components
vi.mock('@/components/AppSidebar', () => ({
  AppSidebar: () => <div data-testid="app-sidebar">Sidebar</div>,
}))

vi.mock('@/components/ui/sidebar', () => ({
  SidebarProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SidebarInset: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SidebarTrigger: () => <button>Toggle Sidebar</button>,
}))

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}))

describe('Wishlist Page', () => {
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

  const mockWishlist = [1, 2] // Product IDs in wishlist
  const mockAddToCart = vi.fn()
  const mockRemoveFromWishlist = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    
    vi.mocked(useAppStore).mockReturnValue({
      products: mockProducts,
      wishlist: mockWishlist,
      addToCart: mockAddToCart,
      removeFromWishlist: mockRemoveFromWishlist,
    } as any)
  })

  it('renders wishlist page with header', () => {
    render(<Wishlist />)
    
    expect(screen.getByText('wishlist')).toBeInTheDocument()
    expect(screen.getByText('productsOnWishlist')).toBeInTheDocument()
  })

  it('displays wishlist products', () => {
    render(<Wishlist />)
    
    // Should show only products in wishlist
    expect(screen.getByText('Jamón Ibérico')).toBeInTheDocument()
    expect(screen.getByText('Manchego Cheese')).toBeInTheDocument()
    expect(screen.queryByText('Extra Virgin Olive Oil')).not.toBeInTheDocument()
  })

  it('shows product details correctly', () => {
    render(<Wishlist />)
    
    const productCard = screen.getByText('Jamón Ibérico').closest('[data-testid="wishlist-item"]')!
    
    expect(within(productCard).getByText('HAM001')).toBeInTheDocument()
    expect(within(productCard).getByText('Ham')).toBeInTheDocument()
    expect(within(productCard).getByText('€89.99')).toBeInTheDocument()
    expect(within(productCard).getByText(/€107\.09.*inkl\. MwSt\./)).toBeInTheDocument()
  })

  it('filters wishlist items by search', async () => {
    const user = userEvent.setup()
    render(<Wishlist />)
    
    const searchInput = screen.getByPlaceholderText('searchWishlist')
    await user.type(searchInput, 'Jamón')
    
    expect(screen.getByText('Jamón Ibérico')).toBeInTheDocument()
    expect(screen.queryByText('Manchego Cheese')).not.toBeInTheDocument()
  })

  it('adds product to cart from wishlist', async () => {
    const user = userEvent.setup()
    render(<Wishlist />)
    
    const productCard = screen.getByText('Jamón Ibérico').closest('[data-testid="wishlist-item"]')!
    const addToCartButton = within(productCard).getByText('addToCart')
    
    await user.click(addToCartButton)
    
    expect(mockAddToCart).toHaveBeenCalledWith(1, 1)
  })

  it('removes product from wishlist', async () => {
    const user = userEvent.setup()
    render(<Wishlist />)
    
    const productCard = screen.getByText('Jamón Ibérico').closest('[data-testid="wishlist-item"]')!
    const removeButton = within(productCard).getByText('remove')
    
    await user.click(removeButton)
    
    expect(mockRemoveFromWishlist).toHaveBeenCalledWith(1)
  })

  it('adds all available items to cart', async () => {
    const user = userEvent.setup()
    render(<Wishlist />)
    
    const addAllButton = screen.getByText('addAllToCart')
    await user.click(addAllButton)
    
    // Should add both products (IDs 1 and 2) to cart
    expect(mockAddToCart).toHaveBeenCalledWith(1, 1)
    expect(mockAddToCart).toHaveBeenCalledWith(2, 1)
    expect(mockAddToCart).toHaveBeenCalledTimes(2)
  })

  it('shows stock status correctly', () => {
    render(<Wishlist />)
    
    const jamónCard = screen.getByText('Jamón Ibérico').closest('[data-testid="wishlist-item"]')!
    expect(within(jamónCard).getByText('inStock')).toBeInTheDocument()
    expect(within(jamónCard).getByText('50')).toBeInTheDocument()
  })

  it('disables add to cart for out of stock items', () => {
    // Add out of stock item to wishlist
    vi.mocked(useAppStore).mockReturnValue({
      products: mockProducts,
      wishlist: [1, 2, 3], // Include out of stock item
      addToCart: mockAddToCart,
      removeFromWishlist: mockRemoveFromWishlist,
    } as any)
    
    render(<Wishlist />)
    
    const oilCard = screen.getByText('Extra Virgin Olive Oil').closest('[data-testid="wishlist-item"]')!
    const addToCartButton = within(oilCard).getByText('addToCart')
    
    expect(addToCartButton).toBeDisabled()
  })

  it('exports wishlist as PDF', async () => {
    const user = userEvent.setup()
    render(<Wishlist />)
    
    const exportButton = screen.getByText('exportAsPDF')
    await user.click(exportButton)
    
    const wishlistProducts = mockProducts.filter(p => mockWishlist.includes(p.id))
    expect(pdfExport.generateWishlistPDF).toHaveBeenCalledWith(wishlistProducts)
  })

  it('shows empty state when wishlist is empty', () => {
    vi.mocked(useAppStore).mockReturnValue({
      products: mockProducts,
      wishlist: [],
      addToCart: mockAddToCart,
      removeFromWishlist: mockRemoveFromWishlist,
    } as any)
    
    render(<Wishlist />)
    
    expect(screen.getByText('yourWishlistIsEmpty')).toBeInTheDocument()
    expect(screen.getByText('addProductsToWishlist')).toBeInTheDocument()
    expect(screen.getByText('browseProducts')).toBeInTheDocument()
  })

  it('shows empty state when search returns no results', async () => {
    const user = userEvent.setup()
    render(<Wishlist />)
    
    const searchInput = screen.getByPlaceholderText('searchWishlist')
    await user.type(searchInput, 'NonExistentProduct')
    
    expect(screen.getByText('noProductsFoundWishlist')).toBeInTheDocument()
    expect(screen.getByText('tryDifferentSearch')).toBeInTheDocument()
  })

  it('navigates to products page when clicking browse products', async () => {
    const user = userEvent.setup()
    
    vi.mocked(useAppStore).mockReturnValue({
      products: mockProducts,
      wishlist: [],
      addToCart: mockAddToCart,
      removeFromWishlist: mockRemoveFromWishlist,
    } as any)
    
    render(<Wishlist />)
    
    const browseButton = screen.getByText('browseProducts')
    await user.click(browseButton)
    
    // Should navigate (mocked in test utils)
  })

  it('displays product count correctly', () => {
    render(<Wishlist />)
    
    // Should show "2 products on your wishlist"
    expect(screen.getByText('productsOnWishlist')).toBeInTheDocument()
  })

  it('handles share wishlist functionality', async () => {
    const user = userEvent.setup()
    render(<Wishlist />)
    
    const shareButton = screen.getByText('shareWishlist')
    await user.click(shareButton)
    
    // This would typically open a share dialog or copy link
    // For now, just verify button is clickable
    expect(shareButton).toBeInTheDocument()
  })

  it('shows wishlist actions section', () => {
    render(<Wishlist />)
    
    expect(screen.getByText('wishlistActions')).toBeInTheDocument()
    expect(screen.getByText('manageEntireWishlist')).toBeInTheDocument()
    expect(screen.getByText('addAllAvailableItems')).toBeInTheDocument()
  })

  it('displays date when product was added', () => {
    render(<Wishlist />)
    
    // Check for "Added: " text
    const wishlistItems = screen.getAllByTestId('wishlist-item')
    wishlistItems.forEach(item => {
      expect(within(item).getByText('added')).toBeInTheDocument()
    })
  })

  it('quick add functionality with quantity', async () => {
    const user = userEvent.setup()
    render(<Wishlist />)
    
    const productCard = screen.getByText('Jamón Ibérico').closest('[data-testid="wishlist-item"]')!
    const quantityInput = within(productCard).getByRole('spinbutton')
    
    // Change quantity to 3
    await user.clear(quantityInput)
    await user.type(quantityInput, '3')
    
    const addToCartButton = within(productCard).getByText('addToCart')
    await user.click(addToCartButton)
    
    expect(mockAddToCart).toHaveBeenCalledWith(1, 3)
  })
})