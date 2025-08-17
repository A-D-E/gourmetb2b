import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MainSection } from './MainSection'
import { render } from '@/test/test-utils'

describe('MainSection', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders all sections', () => {
    render(<MainSection />)
    
    // Hero images
    expect(screen.getByAltText('Spanish Gourmet 1')).toBeInTheDocument()
    
    // Brand section
    expect(screen.getByText('gourmetB2B')).toBeInTheDocument()
    expect(screen.getByText('barcelona')).toBeInTheDocument()
    
    // Main content
    expect(screen.getByText('heading')).toBeInTheDocument()
    expect(screen.getByText('subheading')).toBeInTheDocument()
    expect(screen.getByText('description1')).toBeInTheDocument()
    expect(screen.getByText('description2')).toBeInTheDocument()
    expect(screen.getByText('description3')).toBeInTheDocument()
    expect(screen.getByText('description4')).toBeInTheDocument()
    
    // Contact form
    expect(screen.getByText('sendMail')).toBeInTheDocument()
  })

  it('renders hero image carousel', () => {
    render(<MainSection />)
    
    // All 4 images should be rendered
    expect(screen.getByAltText('Spanish Gourmet 1')).toBeInTheDocument()
    expect(screen.getByAltText('Spanish Gourmet 2')).toBeInTheDocument()
    expect(screen.getByAltText('Spanish Gourmet 3')).toBeInTheDocument()
    expect(screen.getByAltText('Spanish Gourmet 4')).toBeInTheDocument()
  })

  it('shows first image initially', () => {
    render(<MainSection />)
    
    const firstImage = screen.getByAltText('Spanish Gourmet 1')
    const secondImage = screen.getByAltText('Spanish Gourmet 2')
    
    expect(firstImage).toHaveClass('opacity-100')
    expect(secondImage).toHaveClass('opacity-0')
  })

  it('rotates images automatically', async () => {
    render(<MainSection />)
    
    const firstImage = screen.getByAltText('Spanish Gourmet 1')
    const secondImage = screen.getByAltText('Spanish Gourmet 2')
    
    // Initially first image is visible
    expect(firstImage).toHaveClass('opacity-100')
    expect(secondImage).toHaveClass('opacity-0')
    
    // Advance timer by 7 seconds
    vi.advanceTimersByTime(7000)
    
    await waitFor(() => {
      expect(firstImage).toHaveClass('opacity-0')
      expect(secondImage).toHaveClass('opacity-100')
    })
  })

  it('cycles through all images', async () => {
    render(<MainSection />)
    
    const images = [
      screen.getByAltText('Spanish Gourmet 1'),
      screen.getByAltText('Spanish Gourmet 2'),
      screen.getByAltText('Spanish Gourmet 3'),
      screen.getByAltText('Spanish Gourmet 4'),
    ]
    
    // Check each transition
    for (let i = 0; i < 4; i++) {
      const currentImage = images[i]
      const nextImage = images[(i + 1) % 4]
      
      expect(currentImage).toHaveClass('opacity-100')
      
      vi.advanceTimersByTime(7000)
      
      await waitFor(() => {
        expect(currentImage).toHaveClass('opacity-0')
        expect(nextImage).toHaveClass('opacity-100')
      })
    }
  })

  it('renders logo between sections', () => {
    render(<MainSection />)
    
    const sealLogo = screen.getByAltText('Gourmet B2B Seal')
    expect(sealLogo).toBeInTheDocument()
    expect(sealLogo).toHaveClass('h-64', 'w-64', 'drop-shadow-lg')
  })

  it('renders discover shop link', () => {
    render(<MainSection />)
    
    const shopLink = screen.getByRole('link', { name: 'discoverShop' })
    expect(shopLink).toHaveAttribute('href', '/store')
    expect(shopLink).toHaveClass('bg-primary', 'text-primary-foreground')
  })

  it('renders contact form with all fields', () => {
    render(<MainSection />)
    
    // Form fields
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/subject/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/message/i)).toBeInTheDocument()
    
    // Submit button
    expect(screen.getByRole('button', { name: 'submit' })).toBeInTheDocument()
  })

  it('marks required fields with asterisk', () => {
    render(<MainSection />)
    
    const labels = screen.getAllByText('*')
    expect(labels).toHaveLength(4) // All form fields are required
    
    labels.forEach(label => {
      expect(label).toHaveClass('text-primary')
    })
  })

  it('allows form input', async () => {
    const user = userEvent.setup({ delay: null })
    render(<MainSection />)
    
    const nameInput = screen.getByLabelText(/name/i)
    const emailInput = screen.getByLabelText(/email/i)
    const subjectInput = screen.getByLabelText(/subject/i)
    const messageInput = screen.getByLabelText(/message/i)
    
    await user.type(nameInput, 'John Doe')
    await user.type(emailInput, 'john@example.com')
    await user.type(subjectInput, 'Test Subject')
    await user.type(messageInput, 'Test message content')
    
    expect(nameInput).toHaveValue('John Doe')
    expect(emailInput).toHaveValue('john@example.com')
    expect(subjectInput).toHaveValue('Test Subject')
    expect(messageInput).toHaveValue('Test message content')
  })

  it('renders decorative divider', () => {
    render(<MainSection />)
    
    const dividerImage = screen.getByAltText('Divider')
    expect(dividerImage).toBeInTheDocument()
    expect(dividerImage).toHaveClass('h-6', 'mx-4')
  })

  it('applies correct section backgrounds', () => {
    const { container } = render(<MainSection />)
    
    // Main sections have white background
    const mainSections = container.querySelectorAll('section.bg-white')
    expect(mainSections.length).toBeGreaterThan(0)
    
    // Contact form section has gray background
    const contactSection = screen.getByText('sendMail').closest('section')
    expect(contactSection).toHaveClass('bg-gray-50')
  })

  it('applies responsive styles', () => {
    render(<MainSection />)
    
    // Title has responsive text size
    const title = screen.getByText('gourmetB2B')
    expect(title).toHaveClass('text-4xl', 'md:text-5xl')
    
    // Heading has responsive text size
    const heading = screen.getByText('heading')
    expect(heading).toHaveClass('text-2xl', 'md:text-3xl')
  })

  it('cleans up interval on unmount', () => {
    const clearIntervalSpy = vi.spyOn(window, 'clearInterval')
    
    const { unmount } = render(<MainSection />)
    
    unmount()
    
    expect(clearIntervalSpy).toHaveBeenCalled()
  })

  it('positions logo absolutely between sections', () => {
    render(<MainSection />)
    
    const logoContainer = screen.getByAltText('Gourmet B2B Seal').parentElement
    expect(logoContainer).toHaveClass('absolute', 'left-1/2', 'transform', '-translate-x-1/2', '-translate-y-1/2', 'z-10')
    expect(logoContainer).toHaveStyle({ top: '60vh' })
  })

  it('renders all form inputs as required', () => {
    render(<MainSection />)
    
    const nameInput = screen.getByLabelText(/name/i)
    const emailInput = screen.getByLabelText(/email/i)
    const subjectInput = screen.getByLabelText(/subject/i)
    const messageInput = screen.getByLabelText(/message/i)
    
    expect(nameInput).toBeRequired()
    expect(emailInput).toBeRequired()
    expect(subjectInput).toBeRequired()
    expect(messageInput).toBeRequired()
  })

  it('applies focus styles to form inputs', () => {
    render(<MainSection />)
    
    const inputs = [
      screen.getByLabelText(/name/i),
      screen.getByLabelText(/email/i),
      screen.getByLabelText(/subject/i),
    ]
    
    inputs.forEach(input => {
      expect(input).toHaveClass('focus:outline-none', 'focus:ring-2', 'focus:ring-primary', 'focus:border-transparent')
    })
    
    const textarea = screen.getByLabelText(/message/i)
    expect(textarea).toHaveClass('focus:outline-none', 'focus:ring-2', 'focus:ring-primary', 'focus:border-transparent')
  })
})