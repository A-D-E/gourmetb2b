import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { apiService } from './api'

describe('API Service', () => {
  const mockFetch = vi.mocked(fetch)
  
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('Authentication', () => {
    it('should login successfully', async () => {
      const mockResponse = { 
        jwt: 'test-token',
        user_id: 'USER123',
        userShopId: 'MB123'
      }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
        text: async () => JSON.stringify(mockResponse),
        headers: new Headers(),
      } as Response)

      const result = await apiService.login('test@example.com', 'password')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/auth/login',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({
            mail: 'test@example.com',
            password: 'password',
          }),
        })
      )
      expect(result.success).toBe(true)
      expect(result.data).toMatchObject(mockResponse)
      expect(localStorage.setItem).toHaveBeenCalledWith('api_auth_token', 'Bearer test-token')
    })

    it('should handle login failure', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        statusText: 'Unauthorized',
        text: async () => 'Unauthorized',
        headers: new Headers(),
      } as Response)

      const result = await apiService.login('test@example.com', 'wrong')
      expect(result.success).toBe(false)
      expect(localStorage.setItem).not.toHaveBeenCalled()
    })

    it('should logout successfully', async () => {
      localStorage.setItem('api_auth_token', 'test-token')
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
        text: async () => JSON.stringify({ success: true }),
        headers: new Headers(),
      } as Response)

      await apiService.logout()

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/auth/logout',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-token',
          }),
        })
      )
      expect(localStorage.removeItem).toHaveBeenCalledWith('api_auth_token')
    })
  })

  describe('Password Reset', () => {
    it('should request password reset', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
        text: async () => JSON.stringify({ success: true }),
        headers: new Headers(),
      } as Response)

      const result = await apiService.requestPasswordReset('test@example.com')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/auth/resetPassword',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ email: 'test@example.com' }),
        })
      )
      expect(result).toEqual({ success: true })
    })

    it('should reset password with OTP', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
        text: async () => JSON.stringify({ success: true }),
        headers: new Headers(),
      } as Response)

      const result = await apiService.resetPassword('test@example.com', '123456', 'newpassword')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/auth/resetPassword2',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            email: 'test@example.com',
            otp: '123456',
            newPassword: 'newpassword',
          }),
        })
      )
      expect(result).toEqual({ success: true })
    })
  })

  describe('Data Operations', () => {
    beforeEach(() => {
      localStorage.setItem('api_auth_token', 'test-token')
    })

    it('should fetch data', async () => {
      const mockData = [{ id: 1, name: 'Test' }]
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
        text: async () => JSON.stringify(mockData),
        headers: new Headers(),
      } as Response)

      const result = await apiService.get('/data/products')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/data/products',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-token',
          }),
        })
      )
      expect(result).toEqual(mockData)
    })

    it('should post data', async () => {
      const newData = { name: 'New Product', price: 10.99 }
      const mockResponse = { id: 1, ...newData }
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
        text: async () => JSON.stringify(mockResponse),
        headers: new Headers(),
      } as Response)

      const result = await apiService.post('/data/products', newData)

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/data/products',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-token',
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify(newData),
        })
      )
      expect(result).toEqual(mockResponse)
    })

    it('should patch data', async () => {
      const updates = { name: 'Updated Product' }
      const mockResponse = { id: 1, ...updates }
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
        text: async () => JSON.stringify(mockResponse),
        headers: new Headers(),
      } as Response)

      const result = await apiService.patch('/data/products/1', updates)

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/data/products/1',
        expect.objectContaining({
          method: 'PATCH',
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-token',
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify(updates),
        })
      )
      expect(result).toEqual(mockResponse)
    })

    it('should delete data', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
        text: async () => JSON.stringify({ success: true }),
        headers: new Headers(),
      } as Response)

      const result = await apiService.delete('/data/products/1')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/data/products/1',
        expect.objectContaining({
          method: 'DELETE',
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-token',
          }),
        })
      )
      expect(result).toEqual({ success: true })
    })
  })


  describe('Error Handling', () => {
    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Failed to fetch'))

      const result = await apiService.get('/data/products')
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Cannot connect to server')
    })

    it('should handle 401 errors by removing token', async () => {
      localStorage.setItem('api_auth_token', 'expired-token')
      
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        text: async () => 'Unauthorized',
        headers: new Headers(),
      } as Response)

      const result = await apiService.get('/data/products')
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('401')
      expect(localStorage.removeItem).toHaveBeenCalledWith('api_auth_token')
    })
  })
})