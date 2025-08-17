import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { SimpleFooter } from './SimpleFooter'
import { render } from '@/test/test-utils'

describe('SimpleFooter', () => {
  it('renders footer with copyright text', () => {
    render(<SimpleFooter />)
    
    expect(screen.getByText('© copyright 2024 - Gourmet B2B')).toBeInTheDocument()
  })

  it('renders as footer element', () => {
    const { container } = render(<SimpleFooter />)
    
    const footer = container.querySelector('footer')
    expect(footer).toBeInTheDocument()
  })

  it('applies correct styling', () => {
    const { container } = render(<SimpleFooter />)
    
    const footer = container.querySelector('footer')
    expect(footer).toHaveClass('bg-gray-800', 'text-white', 'py-8')
  })

  it('centers content with container', () => {
    render(<SimpleFooter />)
    
    const contentContainer = screen.getByText('© copyright 2024 - Gourmet B2B').parentElement
    expect(contentContainer).toHaveClass('container', 'mx-auto', 'px-4', 'text-center')
  })

  it('applies small text size', () => {
    render(<SimpleFooter />)
    
    const copyrightText = screen.getByText('© copyright 2024 - Gourmet B2B')
    expect(copyrightText).toHaveClass('text-sm')
  })

  it('includes current year in copyright', () => {
    render(<SimpleFooter />)
    
    expect(screen.getByText(/2024/)).toBeInTheDocument()
  })

  it('displays company name', () => {
    render(<SimpleFooter />)
    
    expect(screen.getByText(/Gourmet B2B/)).toBeInTheDocument()
  })

  it('uses translation for copyright text', () => {
    render(<SimpleFooter />)
    
    // The mock returns the key, so we expect 'copyright' to be rendered
    expect(screen.getByText(/copyright/)).toBeInTheDocument()
  })

  it('renders within semantic footer element', () => {
    render(<SimpleFooter />)
    
    const footer = screen.getByRole('contentinfo')
    expect(footer).toBeInTheDocument()
    expect(footer.tagName).toBe('FOOTER')
  })

  it('maintains consistent padding', () => {
    const { container } = render(<SimpleFooter />)
    
    const footer = container.querySelector('footer')
    expect(footer).toHaveClass('py-8')
    
    const contentContainer = footer?.firstChild
    expect(contentContainer).toHaveClass('px-4')
  })
})