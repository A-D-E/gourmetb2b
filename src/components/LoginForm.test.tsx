import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from './LoginForm'
import { render } from '@/test/test-utils'
import { useAppStore } from '@/store/useAppStore'
import { apiService } from '@/services/api'
import { userShopService } from '@/services/userShopService'

// Mock the store
vi.mock('@/store/useAppStore')

// Mock the API services
vi.mock('@/services/api', () => ({
  apiService: {
    login: vi.fn(),
  },
}))

vi.mock('@/services/userShopService', () => ({
  userShopService: {
    getUserShopData: vi.fn(),
  },
}))

// Mock the toast hook
vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}))

// Mock navigation at module level
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('LoginForm', () => {
  const mockSetUser = vi.fn()
  const mockSetProducts = vi.fn()
  const mockSetCurrentLanguage = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    
    // Setup store mock
    vi.mocked(useAppStore).mockReturnValue({
      setUser: mockSetUser,
      setProducts: mockSetProducts,
      setCurrentLanguage: mockSetCurrentLanguage,
    } as any)
  })

  it('renders login form with all fields', () => {
    render(<LoginForm />)
    
    expect(screen.getByText('Login')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument()
  })


  it('validates required fields', async () => {
    const user = userEvent.setup()
    render(<LoginForm />)
    
    const submitButton = screen.getByRole('button', { name: 'login' })
    await user.click(submitButton)
    
    // Form should not submit with empty fields
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('handles successful login', async () => {
    const user = userEvent.setup()
    const mockUserData = {
      username: 'test@example.com',
      firstname: 'Test',
      lastname: 'User',
      email: 'test@example.com',
      id: 'MB123',
      shop_data: {
        language: 'de',
        company: 'Test Company',
        assigned_products: [
          {
            id: 1,
            name: 'Test Product',
            price: 10.99,
            stock: 100,
            category: 'Test',
            sku: 'TEST001',
          },
        ],
      },
    }

    vi.mocked(apiService.login).mockResolvedValue({ 
      success: true, 
      token: 'test-token' 
    })
    vi.mocked(userShopService.getUserShopData).mockResolvedValue(mockUserData)

    render(<LoginForm />)
    
    // Fill in the form
    await user.type(screen.getByLabelText('email'), 'test@example.com')
    await user.type(screen.getByLabelText('password'), 'testpassword')
    
    // Submit the form
    await user.click(screen.getByRole('button', { name: 'login' }))
    
    // Wait for async operations
    await waitFor(() => {
      expect(apiService.login).toHaveBeenCalledWith('test@example.com', 'testpassword')
      expect(userShopService.getUserShopData).toHaveBeenCalledWith('test@example.com')
      expect(mockSetUser).toHaveBeenCalled()
      expect(mockSetProducts).toHaveBeenCalled()
      expect(mockSetCurrentLanguage).toHaveBeenCalledWith('de')
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard')
    })
  })

  it('handles login failure', async () => {
    const user = userEvent.setup()
    
    vi.mocked(apiService.login).mockRejectedValue(new Error('Invalid credentials'))

    render(<LoginForm />)
    
    await user.type(screen.getByLabelText('email'), 'test@example.com')
    await user.type(screen.getByLabelText('password'), 'wrongpassword')
    await user.click(screen.getByRole('button', { name: 'login' }))
    
    await waitFor(() => {
      expect(mockNavigate).not.toHaveBeenCalled()
      expect(mockSetUser).not.toHaveBeenCalled()
    })
  })

  it('shows loading state during login', async () => {
    const user = userEvent.setup()
    
    // Create a promise that we can control
    let resolveLogin: any
    const loginPromise = new Promise((resolve) => {
      resolveLogin = resolve
    })
    
    vi.mocked(apiService.login).mockReturnValue(loginPromise as any)

    render(<LoginForm />)
    
    await user.type(screen.getByLabelText('email'), 'test@example.com')
    await user.type(screen.getByLabelText('password'), 'testpassword')
    
    const submitButton = screen.getByRole('button', { name: 'login' })
    await user.click(submitButton)
    
    // Button should show loading state
    expect(submitButton).toHaveTextContent('loggingIn')
    expect(submitButton).toBeDisabled()
    
    // Resolve the login
    resolveLogin({ success: true, token: 'test-token' })
  })

  it('fills demo credentials when clicking demo text', async () => {
    const user = userEvent.setup()
    render(<LoginForm />)
    
    // Click on demo email
    const demoEmail = screen.getByText(/demo@example.com/)
    await user.click(demoEmail)
    
    // Check if email field is filled
    const emailInput = screen.getByLabelText('email') as HTMLInputElement
    expect(emailInput.value).toBe('demo@example.com')
  })
})