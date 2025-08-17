import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Settings from './Settings'
import { render } from '@/test/test-utils'
import { useAppStore } from '@/store/useAppStore'
import { userShopService } from '@/services/userShopService'
import { apiService } from '@/services/api'

// Mock the store
vi.mock('@/store/useAppStore')

// Mock services
vi.mock('@/services/userShopService', () => ({
  userShopService: {
    updateUserShopData: vi.fn(),
  },
}))

vi.mock('@/services/api', () => ({
  apiService: {
    requestPasswordReset: vi.fn(),
    resetPassword: vi.fn(),
  },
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

vi.mock('@/components/ui/input-otp', () => ({
  InputOTP: ({ value, onChange, children }: any) => (
    <div data-testid="input-otp">
      {Array.from({ length: 6 }).map((_, i) => (
        <input
          key={i}
          data-testid={`otp-input-${i}`}
          type="text"
          maxLength={1}
          value={value?.[i] || ''}
          onChange={(e) => {
            const newValue = value?.split('') || []
            newValue[i] = e.target.value
            onChange?.(newValue.join(''))
          }}
        />
      ))}
    </div>
  ),
  InputOTPGroup: ({ children }: any) => <div>{children}</div>,
  InputOTPSlot: ({ index }: any) => <div data-index={index} />,
}))

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}))

describe('Settings Page', () => {
  const mockUser = {
    id: '1',
    userShopId: 'MB123',
    name: 'John Doe',
    email: 'john@example.com',
    company: 'Test Company GmbH',
    phone: '+49 123 456789',
    website: 'https://testcompany.com',
    taxId: 'DE123456789',
    address: {
      street: 'Test Street',
      houseNumber: '123',
      city: 'Berlin',
      zipCode: '10115',
      country: 'Germany',
    },
  }

  const mockUpdateUser = vi.fn()
  const mockSetCurrentLanguage = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    
    vi.mocked(useAppStore).mockReturnValue({
      user: mockUser,
      updateUser: mockUpdateUser,
      currentLanguage: 'de',
      setCurrentLanguage: mockSetCurrentLanguage,
    } as any)
  })

  it('renders settings page with tabs', () => {
    render(<Settings />)
    
    expect(screen.getByText('settings')).toBeInTheDocument()
    expect(screen.getByText('settingsDesc')).toBeInTheDocument()
    
    // Check tabs
    expect(screen.getByText('profile')).toBeInTheDocument()
    expect(screen.getByText('company')).toBeInTheDocument()
    expect(screen.getByText('security')).toBeInTheDocument()
  })

  describe('Profile Tab', () => {
    it('displays user profile information', () => {
      render(<Settings />)
      
      // Profile tab should be active by default
      expect(screen.getByDisplayValue('John')).toBeInTheDocument() // firstname
      expect(screen.getByDisplayValue('Doe')).toBeInTheDocument() // lastname
      expect(screen.getByDisplayValue('+49 123 456789')).toBeInTheDocument()
      expect(screen.getByDisplayValue('https://testcompany.com')).toBeInTheDocument()
    })

    it('updates profile information', async () => {
      const user = userEvent.setup()
      vi.mocked(userShopService.updateUserShopData).mockResolvedValue({ success: true })
      
      render(<Settings />)
      
      // Update firstname
      const firstnameInput = screen.getByLabelText('firstname')
      await user.clear(firstnameInput)
      await user.type(firstnameInput, 'Jane')
      
      // Update lastname
      const lastnameInput = screen.getByLabelText('lastname')
      await user.clear(lastnameInput)
      await user.type(lastnameInput, 'Smith')
      
      // Save
      const saveButton = screen.getAllByText('save')[0]
      await user.click(saveButton)
      
      await waitFor(() => {
        expect(userShopService.updateUserShopData).toHaveBeenCalledWith(
          'MB123',
          expect.objectContaining({
            firstname: 'Jane',
            lastname: 'Smith',
          })
        )
        expect(mockUpdateUser).toHaveBeenCalled()
      })
    })

    it('changes language preference', async () => {
      const user = userEvent.setup()
      vi.mocked(userShopService.updateUserShopData).mockResolvedValue({ success: true })
      
      render(<Settings />)
      
      // Open language dropdown
      const languageSelect = screen.getByText('languageGerman')
      await user.click(languageSelect)
      
      // Select English
      const englishOption = screen.getByText('languageEnglish')
      await user.click(englishOption)
      
      // Save
      const saveButton = screen.getAllByText('save')[0]
      await user.click(saveButton)
      
      await waitFor(() => {
        expect(mockSetCurrentLanguage).toHaveBeenCalledWith('en')
        expect(userShopService.updateUserShopData).toHaveBeenCalledWith(
          'MB123',
          expect.objectContaining({
            language: 'en',
          })
        )
      })
    })

    it('shows loading state while saving', async () => {
      const user = userEvent.setup()
      
      // Mock slow response
      vi.mocked(userShopService.updateUserShopData).mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
      )
      
      render(<Settings />)
      
      const saveButton = screen.getAllByText('save')[0]
      await user.click(saveButton)
      
      expect(screen.getByText('saving')).toBeInTheDocument()
    })
  })

  describe('Company Tab', () => {
    it('displays company information', async () => {
      const user = userEvent.setup()
      render(<Settings />)
      
      // Switch to company tab
      const companyTab = screen.getByText('company')
      await user.click(companyTab)
      
      expect(screen.getByDisplayValue('Test Company GmbH')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Test Street 123')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Berlin')).toBeInTheDocument()
      expect(screen.getByDisplayValue('10115')).toBeInTheDocument()
      expect(screen.getByDisplayValue('DE123456789')).toBeInTheDocument()
    })

    it('updates company information', async () => {
      const user = userEvent.setup()
      vi.mocked(userShopService.updateUserShopData).mockResolvedValue({ success: true })
      
      render(<Settings />)
      
      // Switch to company tab
      const companyTab = screen.getByText('company')
      await user.click(companyTab)
      
      // Update company name
      const companyInput = screen.getByLabelText('companyName')
      await user.clear(companyInput)
      await user.type(companyInput, 'New Company AG')
      
      // Update address
      const addressInput = screen.getByLabelText('address')
      await user.clear(addressInput)
      await user.type(addressInput, 'New Street 456')
      
      // Save
      const saveButton = screen.getAllByText('save')[1]
      await user.click(saveButton)
      
      await waitFor(() => {
        expect(userShopService.updateUserShopData).toHaveBeenCalledWith(
          'MB123',
          expect.objectContaining({
            company: 'New Company AG',
            adress: 'New Street 456', // Note: API uses 'adress'
          })
        )
      })
    })

    it('selects country from dropdown', async () => {
      const user = userEvent.setup()
      render(<Settings />)
      
      // Switch to company tab
      const companyTab = screen.getByText('company')
      await user.click(companyTab)
      
      // Open country dropdown
      const countrySelect = screen.getByText('countryGermany')
      await user.click(countrySelect)
      
      // Select France
      const franceOption = screen.getByText('countryFrance')
      await user.click(franceOption)
      
      // Save
      const saveButton = screen.getAllByText('save')[1]
      await user.click(saveButton)
      
      await waitFor(() => {
        expect(userShopService.updateUserShopData).toHaveBeenCalledWith(
          'MB123',
          expect.objectContaining({
            country: 'France',
          })
        )
      })
    })
  })

  describe('Security Tab', () => {
    it('displays security settings', async () => {
      const user = userEvent.setup()
      render(<Settings />)
      
      // Switch to security tab
      const securityTab = screen.getByText('security')
      await user.click(securityTab)
      
      expect(screen.getByText('securitySettings')).toBeInTheDocument()
      expect(screen.getByText('changePassword')).toBeInTheDocument()
      expect(screen.getByText('currentSession')).toBeInTheDocument()
    })

    it('initiates password reset', async () => {
      const user = userEvent.setup()
      vi.mocked(apiService.requestPasswordReset).mockResolvedValue({ success: true })
      
      render(<Settings />)
      
      // Switch to security tab
      const securityTab = screen.getByText('security')
      await user.click(securityTab)
      
      // Click reset password
      const resetButton = screen.getByText('resetPassword')
      await user.click(resetButton)
      
      await waitFor(() => {
        expect(apiService.requestPasswordReset).toHaveBeenCalledWith('john@example.com')
      })
      
      // Should show OTP input
      expect(screen.getByTestId('input-otp')).toBeInTheDocument()
    })

    it('completes password reset with OTP', async () => {
      const user = userEvent.setup()
      vi.mocked(apiService.requestPasswordReset).mockResolvedValue({ success: true })
      vi.mocked(apiService.resetPassword).mockResolvedValue({ success: true })
      
      render(<Settings />)
      
      // Switch to security tab and start reset
      const securityTab = screen.getByText('security')
      await user.click(securityTab)
      
      const resetButton = screen.getByText('resetPassword')
      await user.click(resetButton)
      
      // Enter OTP
      for (let i = 0; i < 6; i++) {
        const otpInput = screen.getByTestId(`otp-input-${i}`)
        await user.type(otpInput, (i + 1).toString())
      }
      
      // Continue
      const continueButton = screen.getByText('continue')
      await user.click(continueButton)
      
      // Enter new password
      const newPasswordInput = screen.getByPlaceholderText('newPassword')
      await user.type(newPasswordInput, 'NewPassword123!')
      
      const confirmPasswordInput = screen.getByPlaceholderText('confirmPassword')
      await user.type(confirmPasswordInput, 'NewPassword123!')
      
      // Reset password
      const resetPasswordButton = screen.getAllByText('resetPassword')[1]
      await user.click(resetPasswordButton)
      
      await waitFor(() => {
        expect(apiService.resetPassword).toHaveBeenCalledWith(
          'john@example.com',
          '123456',
          'NewPassword123!'
        )
      })
    })

    it('validates password requirements', async () => {
      const user = userEvent.setup()
      vi.mocked(apiService.requestPasswordReset).mockResolvedValue({ success: true })
      
      render(<Settings />)
      
      // Navigate to password reset
      const securityTab = screen.getByText('security')
      await user.click(securityTab)
      
      const resetButton = screen.getByText('resetPassword')
      await user.click(resetButton)
      
      // Enter OTP and continue
      for (let i = 0; i < 6; i++) {
        const otpInput = screen.getByTestId(`otp-input-${i}`)
        await user.type(otpInput, '1')
      }
      
      const continueButton = screen.getByText('continue')
      await user.click(continueButton)
      
      // Type weak password
      const newPasswordInput = screen.getByPlaceholderText('newPassword')
      await user.type(newPasswordInput, 'weak')
      
      // Check requirements
      expect(screen.getByText('8 characters')).toHaveClass('text-muted-foreground')
      expect(screen.getByText('1 uppercase letter')).toHaveClass('text-muted-foreground')
      expect(screen.getByText('1 special character')).toHaveClass('text-muted-foreground')
    })

    it('shows password mismatch error', async () => {
      const user = userEvent.setup()
      vi.mocked(apiService.requestPasswordReset).mockResolvedValue({ success: true })
      
      render(<Settings />)
      
      // Navigate to password reset
      const securityTab = screen.getByText('security')
      await user.click(securityTab)
      
      const resetButton = screen.getByText('resetPassword')
      await user.click(resetButton)
      
      // Enter OTP and continue
      for (let i = 0; i < 6; i++) {
        const otpInput = screen.getByTestId(`otp-input-${i}`)
        await user.type(otpInput, '1')
      }
      
      const continueButton = screen.getByText('continue')
      await user.click(continueButton)
      
      // Enter mismatched passwords
      const newPasswordInput = screen.getByPlaceholderText('newPassword')
      await user.type(newPasswordInput, 'NewPassword123!')
      
      const confirmPasswordInput = screen.getByPlaceholderText('confirmPassword')
      await user.type(confirmPasswordInput, 'DifferentPassword123!')
      
      // Try to reset
      const resetPasswordButton = screen.getAllByText('resetPassword')[1]
      await user.click(resetPasswordButton)
      
      // Should not call API
      expect(apiService.resetPassword).not.toHaveBeenCalled()
    })

    it('displays current session info', async () => {
      const user = userEvent.setup()
      render(<Settings />)
      
      // Switch to security tab
      const securityTab = screen.getByText('security')
      await user.click(securityTab)
      
      expect(screen.getByText('currentSession')).toBeInTheDocument()
      expect(screen.getByText('lastActivity')).toBeInTheDocument()
      
      // Should show current date
      const today = new Date().toLocaleDateString('de-DE')
      expect(screen.getByText(new RegExp(today))).toBeInTheDocument()
    })
  })

  it('handles API errors gracefully', async () => {
    const user = userEvent.setup()
    vi.mocked(userShopService.updateUserShopData).mockRejectedValue(new Error('API Error'))
    
    render(<Settings />)
    
    const saveButton = screen.getAllByText('save')[0]
    await user.click(saveButton)
    
    await waitFor(() => {
      // Should show error toast (mocked)
      expect(mockUpdateUser).not.toHaveBeenCalled()
    })
  })

  it('handles missing user shop ID', async () => {
    const user = userEvent.setup()
    
    // Mock user without userShopId
    vi.mocked(useAppStore).mockReturnValue({
      user: { ...mockUser, userShopId: undefined },
      updateUser: mockUpdateUser,
      currentLanguage: 'de',
      setCurrentLanguage: mockSetCurrentLanguage,
    } as any)
    
    render(<Settings />)
    
    const saveButton = screen.getAllByText('save')[0]
    await user.click(saveButton)
    
    // Should not call API
    expect(userShopService.updateUserShopData).not.toHaveBeenCalled()
  })
})