import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import NotFound from './NotFound'
import { render } from '@/test/test-utils'

// Mock console.error
const mockConsoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

// Mock useLocation
const mockLocation = { pathname: '/non-existent-page' }
vi.mock('react-router-dom', () => ({
  useLocation: () => mockLocation,
}))

describe('NotFound Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders 404 error page', () => {
    render(<NotFound />)
    
    expect(screen.getByText('404')).toBeInTheDocument()
    expect(screen.getByText('Oops! Page not found')).toBeInTheDocument()
    expect(screen.getByText('Return to Home')).toBeInTheDocument()
  })

  it('logs error to console with current path', () => {
    render(<NotFound />)
    
    expect(mockConsoleError).toHaveBeenCalledWith(
      '404 Error: User attempted to access non-existent route:',
      '/non-existent-page'
    )
  })

  it('logs different paths correctly', () => {
    mockLocation.pathname = '/another/invalid/path'
    render(<NotFound />)
    
    expect(mockConsoleError).toHaveBeenCalledWith(
      '404 Error: User attempted to access non-existent route:',
      '/another/invalid/path'
    )
  })

  it('provides link to home page', () => {
    render(<NotFound />)
    
    const homeLink = screen.getByRole('link', { name: 'Return to Home' })
    expect(homeLink).toHaveAttribute('href', '/')
  })

  it('applies correct styling', () => {
    const { container } = render(<NotFound />)
    
    // Page wrapper
    const pageWrapper = container.firstChild
    expect(pageWrapper).toHaveClass('min-h-screen', 'flex', 'items-center', 'justify-center', 'bg-gray-100')
    
    // Content wrapper
    const contentWrapper = screen.getByText('404').parentElement
    expect(contentWrapper).toHaveClass('text-center')
  })

  it('styles 404 heading correctly', () => {
    render(<NotFound />)
    
    const heading = screen.getByText('404')
    expect(heading).toHaveClass('text-4xl', 'font-bold', 'mb-4')
    expect(heading.tagName).toBe('H1')
  })

  it('styles error message correctly', () => {
    render(<NotFound />)
    
    const message = screen.getByText('Oops! Page not found')
    expect(message).toHaveClass('text-xl', 'text-gray-600', 'mb-4')
    expect(message.tagName).toBe('P')
  })

  it('styles home link correctly', () => {
    render(<NotFound />)
    
    const link = screen.getByRole('link', { name: 'Return to Home' })
    expect(link).toHaveClass('text-blue-500', 'hover:text-blue-700', 'underline')
  })

  it('centers content vertically and horizontally', () => {
    const { container } = render(<NotFound />)
    
    const pageWrapper = container.firstChild
    expect(pageWrapper).toHaveClass('flex', 'items-center', 'justify-center')
  })

  it('logs error only once per mount', () => {
    const { rerender } = render(<NotFound />)
    
    expect(mockConsoleError).toHaveBeenCalledTimes(1)
    
    // Re-render without path change
    rerender(<NotFound />)
    expect(mockConsoleError).toHaveBeenCalledTimes(1)
    
    // Change path
    mockLocation.pathname = '/another-404'
    rerender(<NotFound />)
    expect(mockConsoleError).toHaveBeenCalledTimes(2)
  })

  it('handles root 404 path', () => {
    mockLocation.pathname = '/'
    render(<NotFound />)
    
    expect(mockConsoleError).toHaveBeenCalledWith(
      '404 Error: User attempted to access non-existent route:',
      '/'
    )
  })

  it('handles deeply nested 404 paths', () => {
    mockLocation.pathname = '/very/deeply/nested/path/that/does/not/exist'
    render(<NotFound />)
    
    expect(mockConsoleError).toHaveBeenCalledWith(
      '404 Error: User attempted to access non-existent route:',
      '/very/deeply/nested/path/that/does/not/exist'
    )
  })
})