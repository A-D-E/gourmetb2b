import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import Index from './Index'
import { render } from '@/test/test-utils'

// Mock child components
vi.mock('@/components/Header', () => ({
  Header: () => <header data-testid="header">Header Component</header>,
}))

vi.mock('@/components/MainSection', () => ({
  MainSection: () => <main data-testid="main-section">Main Section Component</main>,
}))

vi.mock('@/components/SimpleFooter', () => ({
  SimpleFooter: () => <footer data-testid="footer">Footer Component</footer>,
}))

describe('Index Page', () => {
  it('renders all page components', () => {
    render(<Index />)
    
    expect(screen.getByTestId('header')).toBeInTheDocument()
    expect(screen.getByTestId('main-section')).toBeInTheDocument()
    expect(screen.getByTestId('footer')).toBeInTheDocument()
  })

  it('applies correct page layout', () => {
    const { container } = render(<Index />)
    
    const pageWrapper = container.firstChild
    expect(pageWrapper).toHaveClass('min-h-screen', 'bg-white')
  })

  it('renders components in correct order', () => {
    const { container } = render(<Index />)
    
    const pageWrapper = container.firstChild
    const children = pageWrapper?.children
    
    expect(children).toHaveLength(3)
    expect(children?.[0]).toBe(screen.getByTestId('header'))
    expect(children?.[1]).toBe(screen.getByTestId('main-section'))
    expect(children?.[2]).toBe(screen.getByTestId('footer'))
  })

  it('maintains semantic HTML structure', () => {
    render(<Index />)
    
    // Header should be a header element
    const header = screen.getByTestId('header')
    expect(header.tagName).toBe('HEADER')
    
    // Main section should be a main element
    const main = screen.getByTestId('main-section')
    expect(main.tagName).toBe('MAIN')
    
    // Footer should be a footer element
    const footer = screen.getByTestId('footer')
    expect(footer.tagName).toBe('FOOTER')
  })

  it('provides full viewport height layout', () => {
    const { container } = render(<Index />)
    
    const pageWrapper = container.firstChild
    expect(pageWrapper).toHaveClass('min-h-screen')
  })

  it('sets white background for the page', () => {
    const { container } = render(<Index />)
    
    const pageWrapper = container.firstChild
    expect(pageWrapper).toHaveClass('bg-white')
  })
})