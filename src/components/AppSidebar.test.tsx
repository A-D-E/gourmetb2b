import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppSidebar } from './AppSidebar'
import { render } from '@/test/test-utils'

// Mock router
const mockNavigate = vi.fn()
const mockLocation = { pathname: '/dashboard' }

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useLocation: () => mockLocation,
    NavLink: ({ to, children, end, ...props }: any) => (
      <a href={to} data-testid={`navlink-${to}`} {...props}>
        {children}
      </a>
    ),
  }
})

// Mock sidebar hook
const mockSidebarState = { state: 'expanded' }
vi.mock('@/components/ui/sidebar', async () => {
  const actual = await vi.importActual('@/components/ui/sidebar')
  return {
    ...actual,
    useSidebar: () => mockSidebarState,
    Sidebar: ({ children, ...props }: any) => <div data-testid="sidebar" {...props}>{children}</div>,
    SidebarContent: ({ children }: any) => <div>{children}</div>,
    SidebarGroup: ({ children }: any) => <div>{children}</div>,
    SidebarGroupLabel: ({ children }: any) => <div>{children}</div>,
    SidebarGroupContent: ({ children }: any) => <div>{children}</div>,
    SidebarMenu: ({ children }: any) => <nav>{children}</nav>,
    SidebarMenuItem: ({ children }: any) => <div>{children}</div>,
    SidebarMenuButton: ({ children, asChild, isActive, ...props }: any) => {
      const Component = asChild ? 'div' : 'button'
      return (
        <Component data-active={isActive} {...props}>
          {children}
        </Component>
      )
    },
    SidebarFooter: ({ children }: any) => <footer>{children}</footer>,
  }
})

describe('AppSidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockLocation.pathname = '/dashboard'
    mockSidebarState.state = 'expanded'
  })

  it('renders sidebar with brand and navigation', () => {
    render(<AppSidebar />)
    
    // Brand
    expect(screen.getByAltText('Gourmet B2B')).toBeInTheDocument()
    expect(screen.getByText('GOURMET')).toBeInTheDocument()
    expect(screen.getByText('B2B')).toBeInTheDocument()
    expect(screen.getByText('b2bPortal')).toBeInTheDocument()
    
    // Navigation
    expect(screen.getByText('navigation')).toBeInTheDocument()
    expect(screen.getByText('products')).toBeInTheDocument()
    expect(screen.getByText('orders')).toBeInTheDocument()
    expect(screen.getByText('wishlist')).toBeInTheDocument()
    expect(screen.getByText('settings')).toBeInTheDocument()
    
    // Footer
    expect(screen.getByText('logout')).toBeInTheDocument()
  })

  it('renders all navigation links with correct URLs', () => {
    render(<AppSidebar />)
    
    expect(screen.getByTestId('navlink-/dashboard/products')).toHaveAttribute('href', '/dashboard/products')
    expect(screen.getByTestId('navlink-/dashboard/orders')).toHaveAttribute('href', '/dashboard/orders')
    expect(screen.getByTestId('navlink-/dashboard/wishlist')).toHaveAttribute('href', '/dashboard/wishlist')
    expect(screen.getByTestId('navlink-/dashboard/settings')).toHaveAttribute('href', '/dashboard/settings')
  })

  it('highlights active navigation item based on current path', () => {
    mockLocation.pathname = '/dashboard/products'
    render(<AppSidebar />)
    
    const productsButton = screen.getByTestId('navlink-/dashboard/products').parentElement
    expect(productsButton).toHaveAttribute('data-active', 'true')
    
    const ordersButton = screen.getByTestId('navlink-/dashboard/orders').parentElement
    expect(ordersButton).toHaveAttribute('data-active', 'false')
  })

  it('hides brand text when sidebar is collapsed', () => {
    mockSidebarState.state = 'collapsed'
    render(<AppSidebar />)
    
    // Logo should still be visible
    expect(screen.getByAltText('Gourmet B2B')).toBeInTheDocument()
    
    // Brand text should not be visible
    expect(screen.queryByText('GOURMET')).not.toBeInTheDocument()
    expect(screen.queryByText('b2bPortal')).not.toBeInTheDocument()
  })

  it('renders logout link in footer', () => {
    render(<AppSidebar />)
    
    const logoutLink = screen.getByRole('link', { name: /logout/i })
    expect(logoutLink).toHaveAttribute('href', '/store')
  })

  it('updates active state when path changes', () => {
    const { rerender } = render(<AppSidebar />)
    
    // Initially on dashboard
    mockLocation.pathname = '/dashboard/products'
    rerender(<AppSidebar />)
    
    let productsButton = screen.getByTestId('navlink-/dashboard/products').parentElement
    expect(productsButton).toHaveAttribute('data-active', 'true')
    
    // Change to orders
    mockLocation.pathname = '/dashboard/orders'
    rerender(<AppSidebar />)
    
    productsButton = screen.getByTestId('navlink-/dashboard/products').parentElement
    const ordersButton = screen.getByTestId('navlink-/dashboard/orders').parentElement
    
    expect(productsButton).toHaveAttribute('data-active', 'false')
    expect(ordersButton).toHaveAttribute('data-active', 'true')
  })

  it('renders all navigation icons', () => {
    render(<AppSidebar />)
    
    // Icons are rendered by the mocked Lucide components
    const navItems = screen.getAllByRole('link')
    
    // Should have 4 navigation items + 1 logout link
    expect(navItems).toHaveLength(5)
  })

  it('maintains consistent structure in collapsed state', () => {
    mockSidebarState.state = 'collapsed'
    render(<AppSidebar />)
    
    // Navigation items should still be present
    expect(screen.getByText('products')).toBeInTheDocument()
    expect(screen.getByText('orders')).toBeInTheDocument()
    expect(screen.getByText('wishlist')).toBeInTheDocument()
    expect(screen.getByText('settings')).toBeInTheDocument()
    expect(screen.getByText('logout')).toBeInTheDocument()
  })

  it('uses correct variant and collapsible props', () => {
    render(<AppSidebar />)
    
    const sidebar = screen.getByTestId('sidebar')
    expect(sidebar).toHaveAttribute('variant', 'sidebar')
    expect(sidebar).toHaveAttribute('collapsible', 'icon')
  })

  it('renders navigation group label', () => {
    render(<AppSidebar />)
    
    expect(screen.getByText('navigation')).toBeInTheDocument()
  })

  it('correctly identifies non-active items', () => {
    mockLocation.pathname = '/dashboard/settings'
    render(<AppSidebar />)
    
    const productsButton = screen.getByTestId('navlink-/dashboard/products').parentElement
    const ordersButton = screen.getByTestId('navlink-/dashboard/orders').parentElement
    const wishlistButton = screen.getByTestId('navlink-/dashboard/wishlist').parentElement
    const settingsButton = screen.getByTestId('navlink-/dashboard/settings').parentElement
    
    expect(productsButton).toHaveAttribute('data-active', 'false')
    expect(ordersButton).toHaveAttribute('data-active', 'false')
    expect(wishlistButton).toHaveAttribute('data-active', 'false')
    expect(settingsButton).toHaveAttribute('data-active', 'true')
  })

  it('handles navigation to products page', async () => {
    const user = userEvent.setup()
    render(<AppSidebar />)
    
    const productsLink = screen.getByTestId('navlink-/dashboard/products')
    await user.click(productsLink)
    
    // Navigation is handled by React Router
    expect(productsLink).toHaveAttribute('href', '/dashboard/products')
  })

  it('handles navigation to orders page', async () => {
    const user = userEvent.setup()
    render(<AppSidebar />)
    
    const ordersLink = screen.getByTestId('navlink-/dashboard/orders')
    await user.click(ordersLink)
    
    expect(ordersLink).toHaveAttribute('href', '/dashboard/orders')
  })

  it('handles navigation to wishlist page', async () => {
    const user = userEvent.setup()
    render(<AppSidebar />)
    
    const wishlistLink = screen.getByTestId('navlink-/dashboard/wishlist')
    await user.click(wishlistLink)
    
    expect(wishlistLink).toHaveAttribute('href', '/dashboard/wishlist')
  })

  it('handles navigation to settings page', async () => {
    const user = userEvent.setup()
    render(<AppSidebar />)
    
    const settingsLink = screen.getByTestId('navlink-/dashboard/settings')
    await user.click(settingsLink)
    
    expect(settingsLink).toHaveAttribute('href', '/dashboard/settings')
  })

  it('handles logout action', async () => {
    const user = userEvent.setup()
    render(<AppSidebar />)
    
    const logoutLink = screen.getByRole('link', { name: /logout/i })
    await user.click(logoutLink)
    
    // Logout redirects to /store
    expect(logoutLink).toHaveAttribute('href', '/store')
  })
})