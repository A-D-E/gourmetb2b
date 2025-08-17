import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Header } from './Header'
import { render } from '@/test/test-utils'
import { useAppStore } from '@/store/useAppStore'

// Mock the store
vi.mock('@/store/useAppStore')

// Mock Cart component
vi.mock('@/components/Cart', () => ({
  Cart: () => <div data-testid="cart">Cart</div>,
}))

// Store mock functions at module level
const mockChangeLanguage = vi.fn()

// Mock i18next - preserve the original module
vi.mock('react-i18next', async () => {
  const actual = await vi.importActual('react-i18next')
  return {
    ...actual,
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: {
        changeLanguage: mockChangeLanguage,
      },
    }),
  }
})

describe('Header', () => {
  const mockUpdateUserLanguage = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useAppStore).mockReturnValue({
      updateUserLanguage: mockUpdateUserLanguage,
    } as any)
  })

  it('renders header with logo and navigation', () => {
    render(<Header />)
    
    // Logo
    expect(screen.getByAltText('Gourmet B2B')).toBeInTheDocument()
    
    // Navigation links
    expect(screen.getByRole('link', { name: 'home' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'store' })).toBeInTheDocument()
    
    // Cart
    expect(screen.getByTestId('cart')).toBeInTheDocument()
  })

  it('renders language selector buttons', () => {
    render(<Header />)
    
    expect(screen.getByAltText('Français')).toBeInTheDocument()
    expect(screen.getByAltText('Deutsch')).toBeInTheDocument()
    expect(screen.getByAltText('Español')).toBeInTheDocument()
    expect(screen.getByAltText('English')).toBeInTheDocument()
  })

  it('changes language when flag is clicked', async () => {
    const user = userEvent.setup()
    render(<Header />)
    
    // Click French flag
    const frenchFlag = screen.getByAltText('Français')
    await user.click(frenchFlag)
    
    expect(mockChangeLanguage).toHaveBeenCalledWith('fr')
    expect(mockUpdateUserLanguage).toHaveBeenCalledWith('fr')
  })

  it('changes to German language', async () => {
    const user = userEvent.setup()
    render(<Header />)
    
    const germanFlag = screen.getByAltText('Deutsch')
    await user.click(germanFlag)
    
    expect(mockChangeLanguage).toHaveBeenCalledWith('de')
    expect(mockUpdateUserLanguage).toHaveBeenCalledWith('de')
  })

  it('changes to Spanish language', async () => {
    const user = userEvent.setup()
    render(<Header />)
    
    const spanishFlag = screen.getByAltText('Español')
    await user.click(spanishFlag)
    
    expect(mockChangeLanguage).toHaveBeenCalledWith('es')
    expect(mockUpdateUserLanguage).toHaveBeenCalledWith('es')
  })

  it('changes to English language', async () => {
    const user = userEvent.setup()
    render(<Header />)
    
    const englishFlag = screen.getByAltText('English')
    await user.click(englishFlag)
    
    expect(mockChangeLanguage).toHaveBeenCalledWith('en')
    expect(mockUpdateUserLanguage).toHaveBeenCalledWith('en')
  })

  it('shows mobile menu button on small screens', () => {
    render(<Header />)
    
    // Find button by its unique class
    const buttons = screen.getAllByRole('button')
    const mobileMenuButton = buttons.find(btn => btn.className.includes('md:hidden'))
    expect(mobileMenuButton).toBeInTheDocument()
  })

  it('toggles mobile menu when button is clicked', async () => {
    const user = userEvent.setup()
    render(<Header />)
    
    // Mobile menu should not be visible initially
    expect(screen.queryByRole('navigation', { name: /mobile/i })).not.toBeInTheDocument()
    
    // Click mobile menu button
    const mobileMenuButton = screen.getByRole('button', { name: /menu/i })
    await user.click(mobileMenuButton)
    
    // Mobile menu should now be visible
    const mobileNav = screen.getAllByRole('link')
    expect(mobileNav.filter(link => link.textContent === 'home').length).toBe(2) // Desktop + Mobile
    expect(mobileNav.filter(link => link.textContent === 'store').length).toBe(2) // Desktop + Mobile
  })

  it('closes mobile menu when clicked again', async () => {
    const user = userEvent.setup()
    render(<Header />)
    
    const mobileMenuButton = screen.getByRole('button', { name: /menu/i })
    
    // Open menu
    await user.click(mobileMenuButton)
    expect(screen.getAllByRole('link')).toHaveLength(4) // 2 desktop + 2 mobile
    
    // Close menu
    await user.click(mobileMenuButton)
    expect(screen.getAllByRole('link')).toHaveLength(2) // Only desktop links
  })

  it('applies correct styling to header', () => {
    const { container } = render(<Header />)
    
    const header = container.querySelector('header')
    expect(header).toHaveClass('sticky', 'top-0', 'z-50', 'w-full', 'bg-white', 'border-b', 'border-border/40')
  })

  it('hides language flags on mobile', () => {
    render(<Header />)
    
    const flagContainer = screen.getByAltText('Français').parentElement?.parentElement
    expect(flagContainer).toHaveClass('hidden', 'md:flex')
  })

  it('renders navigation links with correct hrefs', () => {
    render(<Header />)
    
    const homeLink = screen.getAllByRole('link', { name: 'home' })[0]
    expect(homeLink).toHaveAttribute('href', '/')
    
    const storeLink = screen.getAllByRole('link', { name: 'store' })[0]
    expect(storeLink).toHaveAttribute('href', '/store')
  })

  it('applies hover styles to language buttons', () => {
    render(<Header />)
    
    const frenchButton = screen.getByAltText('Français').parentElement
    expect(frenchButton).toHaveClass('hover:opacity-70', 'transition-opacity')
  })

  it('renders logo with correct dimensions', () => {
    render(<Header />)
    
    const logo = screen.getByAltText('Gourmet B2B')
    expect(logo).toHaveClass('h-12', 'w-12')
    expect(logo).toHaveAttribute('src', '/lovable-uploads/5212c19c-cfae-48ed-b0ef-28330f050b59.png')
  })

  it('maintains header height', () => {
    render(<Header />)
    
    const headerContent = screen.getByAltText('Gourmet B2B').closest('.flex')
    expect(headerContent).toHaveClass('h-16')
  })

  it('applies correct container styling', () => {
    render(<Header />)
    
    const container = screen.getByAltText('Gourmet B2B').closest('.container')
    expect(container).toHaveClass('container', 'mx-auto', 'px-4', 'lg:px-8')
  })

  it('renders mobile navigation with correct styling', async () => {
    const user = userEvent.setup()
    render(<Header />)
    
    // Open mobile menu
    const mobileMenuButton = screen.getByRole('button', { name: /menu/i })
    await user.click(mobileMenuButton)
    
    // Check mobile nav container
    const mobileNavContainer = screen.getAllByRole('link')[2].closest('div')
    expect(mobileNavContainer).toHaveClass('md:hidden', 'py-4', 'border-t', 'border-border/40')
    
    // Check mobile nav styling
    const mobileNav = mobileNavContainer?.querySelector('nav')
    expect(mobileNav).toHaveClass('flex', 'flex-col', 'space-y-4')
  })
})