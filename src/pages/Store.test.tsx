import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import Store from './Store'
import { render } from '@/test/test-utils'

// Mock child components
vi.mock('@/components/Header', () => ({
  Header: () => <header data-testid="header">Header</header>,
}))

vi.mock('@/components/SimpleFooter', () => ({
  SimpleFooter: () => <footer data-testid="footer">Footer</footer>,
}))

vi.mock('@/components/LoginForm', () => ({
  LoginForm: () => <div data-testid="login-form">Login Form</div>,
}))

describe('Store Page', () => {
  it('renders store page with all components', () => {
    render(<Store />)
    
    // Header
    expect(screen.getByTestId('header')).toBeInTheDocument()
    
    // Logo and branding
    expect(screen.getByAltText('Gourmet B2B')).toBeInTheDocument()
    expect(screen.getByText('GOURMET')).toBeInTheDocument()
    expect(screen.getByText('B2B')).toBeInTheDocument()
    expect(screen.getByText('b2bPortalForPartners')).toBeInTheDocument()
    
    // Login form
    expect(screen.getByTestId('login-form')).toBeInTheDocument()
    
    // Footer
    expect(screen.getByTestId('footer')).toBeInTheDocument()
  })

  it('displays B2B information section', () => {
    render(<Store />)
    
    // Section title
    expect(screen.getByText('whyGourmetB2B')).toBeInTheDocument()
    
    // Features
    expect(screen.getByText('exclusiveWholesalePrices')).toBeInTheDocument()
    expect(screen.getByText('exclusiveWholesalePricesDesc')).toBeInTheDocument()
    
    expect(screen.getByText('premiumQuality')).toBeInTheDocument()
    expect(screen.getByText('premiumQualityDesc')).toBeInTheDocument()
    
    expect(screen.getByText('reliableDelivery')).toBeInTheDocument()
    expect(screen.getByText('reliableDeliveryDesc')).toBeInTheDocument()
  })

  it('applies correct layout structure', () => {
    render(<Store />)
    
    // Main container
    const mainContainer = screen.getByRole('main')
    expect(mainContainer).toHaveClass('container', 'mx-auto', 'px-4', 'py-16')
    
    // Content wrapper
    const contentWrapper = mainContainer.firstChild
    expect(contentWrapper).toHaveClass('max-w-md', 'mx-auto', 'space-y-8')
  })

  it('centers branding elements', () => {
    render(<Store />)
    
    const brandingSection = screen.getByText('GOURMET').closest('div')
    expect(brandingSection).toHaveClass('text-center')
    
    // Logo should be centered
    const logo = screen.getByAltText('Gourmet B2B')
    expect(logo).toHaveClass('mx-auto')
  })

  it('styles B2B info section correctly', () => {
    render(<Store />)
    
    const infoSection = screen.getByText('whyGourmetB2B').closest('div')
    expect(infoSection).toHaveClass('bg-muted/30', 'rounded-lg', 'p-6', 'text-center')
  })

  it('renders logo with correct dimensions', () => {
    render(<Store />)
    
    const logo = screen.getByAltText('Gourmet B2B')
    expect(logo).toHaveClass('h-16', 'w-16')
    expect(logo).toHaveAttribute('src', '/lovable-uploads/5212c19c-cfae-48ed-b0ef-28330f050b59.png')
  })

  it('structures feature descriptions correctly', () => {
    render(<Store />)
    
    const features = [
      { title: 'exclusiveWholesalePrices', desc: 'exclusiveWholesalePricesDesc' },
      { title: 'premiumQuality', desc: 'premiumQualityDesc' },
      { title: 'reliableDelivery', desc: 'reliableDeliveryDesc' },
    ]
    
    features.forEach(feature => {
      const title = screen.getByText(feature.title)
      const desc = screen.getByText(feature.desc)
      
      expect(title).toHaveClass('font-medium', 'mb-1')
      expect(desc).toHaveClass('text-muted-foreground')
      
      // Description should be in the same container as title
      expect(title.parentElement).toContainElement(desc)
    })
  })

  it('applies correct page background', () => {
    const { container } = render(<Store />)
    
    const pageWrapper = container.firstChild
    expect(pageWrapper).toHaveClass('min-h-screen', 'bg-background')
  })

  it('renders primary color for B2B text', () => {
    render(<Store />)
    
    const b2bText = screen.getByText('B2B')
    expect(b2bText).toHaveClass('text-primary')
  })

  it('displays partner portal description', () => {
    render(<Store />)
    
    const description = screen.getByText('b2bPortalForPartners')
    expect(description).toHaveClass('text-muted-foreground', 'mt-2')
  })

  it('maintains proper heading hierarchy', () => {
    render(<Store />)
    
    // Main heading
    const mainHeading = screen.getByText('GOURMET').closest('h1')
    expect(mainHeading).toBeInTheDocument()
    expect(mainHeading).toHaveClass('text-3xl', 'font-bold', 'text-foreground')
    
    // Section heading
    const sectionHeading = screen.getByText('whyGourmetB2B')
    expect(sectionHeading.tagName).toBe('H3')
    expect(sectionHeading).toHaveClass('text-xl', 'font-semibold', 'mb-4')
    
    // Feature headings
    const featureHeadings = screen.getAllByRole('heading', { level: 4 })
    expect(featureHeadings).toHaveLength(3)
  })

  it('structures content in proper sections', () => {
    render(<Store />)
    
    // Three main sections: branding, login form, info
    const mainContent = screen.getByRole('main').firstChild
    const sections = mainContent?.children
    
    expect(sections).toHaveLength(3)
    
    // First section: branding
    expect(sections?.[0]).toContainElement(screen.getByAltText('Gourmet B2B'))
    
    // Second section: login form
    expect(sections?.[1]).toBe(screen.getByTestId('login-form'))
    
    // Third section: B2B info
    expect(sections?.[2]).toContainElement(screen.getByText('whyGourmetB2B'))
  })
})