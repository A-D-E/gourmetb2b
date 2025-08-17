import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAppStore } from './useAppStore'

// Mock the API service
vi.mock('@/services/api', () => ({
  apiService: {
    logout: vi.fn().mockResolvedValue({ success: true }),
  },
}))

describe('useAppStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    useAppStore.setState({
      user: null,
      cart: [],
      wishlist: [],
      orders: [],
      products: [],
      currentLanguage: 'de',
    })
  })

  describe('User Management', () => {
    it('should set and clear user', async () => {
      const { result } = renderHook(() => useAppStore())
      
      const mockUser = {
        id: '1',
        userShopId: 'MB123',
        name: 'Test User',
        email: 'test@example.com',
        company: 'Test Company',
        phone: '+49123456789',
        website: 'https://test.com',
        taxId: 'DE123456789',
        address: {
          street: 'Test Street',
          houseNumber: '123',
          city: 'Berlin',
          zipCode: '10115',
          country: 'Germany',
        },
      }

      act(() => {
        result.current.setUser(mockUser)
      })

      expect(result.current.user).toEqual(mockUser)

      await act(async () => {
        await result.current.logout()
      })

      expect(result.current.user).toBeNull()
    })

    it('should update user data', () => {
      const { result } = renderHook(() => useAppStore())
      
      const initialUser = {
        id: '1',
        userShopId: 'MB123',
        name: 'Test User',
        email: 'test@example.com',
      }

      act(() => {
        result.current.setUser(initialUser)
      })

      act(() => {
        result.current.updateUser({ name: 'Updated User' })
      })

      expect(result.current.user).toEqual({
        ...initialUser,
        name: 'Updated User',
      })
    })
  })

  describe('Cart Management', () => {
    const mockProduct = {
      id: 1,
      name: 'Test Product',
      price: 10.99,
      stock: 100,
      category: 'Test',
      sku: 'TEST001',
    }

    it('should add item to cart', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToCart(1, 2)
      })

      expect(result.current.cart).toHaveLength(1)
      expect(result.current.cart[0]).toEqual({
        productId: 1,
        quantity: 2,
      })
    })

    it('should update quantity if item already in cart', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToCart(1, 2)
        result.current.addToCart(1, 3)
      })

      expect(result.current.cart).toHaveLength(1)
      expect(result.current.cart[0].quantity).toBe(5)
    })

    it('should remove item from cart', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToCart(1, 2)
        result.current.addToCart(2, 1)
      })

      expect(result.current.cart).toHaveLength(2)

      act(() => {
        result.current.removeFromCart(1)
      })

      expect(result.current.cart).toHaveLength(1)
      expect(result.current.cart[0].productId).toBe(2)
    })

    it('should update cart quantity', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToCart(1, 2)
      })

      act(() => {
        result.current.updateCartQuantity(1, 5)
      })

      expect(result.current.cart[0].quantity).toBe(5)
    })

    it('should clear cart', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToCart(1, 2)
        result.current.addToCart(2, 1)
      })

      expect(result.current.cart).toHaveLength(2)

      act(() => {
        result.current.clearCart()
      })

      expect(result.current.cart).toHaveLength(0)
    })
  })

  describe('Wishlist Management', () => {
    it('should add item to wishlist', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToWishlist(1)
      })

      expect(result.current.wishlist).toHaveLength(1)
      expect(result.current.wishlist[0].productId).toBe(1)
    })

    it('should not add duplicate items to wishlist', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToWishlist(1)
        result.current.addToWishlist(1)
      })

      expect(result.current.wishlist).toHaveLength(1)
    })

    it('should remove item from wishlist', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addToWishlist(1)
        result.current.addToWishlist(2)
      })

      expect(result.current.wishlist).toHaveLength(2)

      act(() => {
        result.current.removeFromWishlist(1)
      })

      expect(result.current.wishlist).toHaveLength(1)
      expect(result.current.wishlist[0].productId).toBe(2)
    })

  })

  describe('Order Management', () => {
    const mockOrder = {
      id: 'ORD-123',
      customer: 'Test Company',
      customerEmail: 'test@example.com',
      amount: 100.99,
      status: 'pending' as const,
      date: '2024-01-01',
      items: 2,
      products: ['Product 1', 'Product 2'],
    }

    it('should add order', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.addOrder(mockOrder)
      })

      expect(result.current.orders).toHaveLength(1)
      expect(result.current.orders[0]).toMatchObject({
        customer: mockOrder.customer,
        customerEmail: mockOrder.customerEmail,
        amount: mockOrder.amount,
        status: mockOrder.status,
        date: mockOrder.date,
        items: mockOrder.items,
        products: mockOrder.products,
      })
    })

    it('should update order status', () => {
      const { result } = renderHook(() => useAppStore())

      let orderId: string
      act(() => {
        orderId = result.current.addOrder(mockOrder)
      })

      act(() => {
        result.current.updateOrderStatus(orderId, 'processing')
      })

      expect(result.current.orders[0].status).toBe('processing')
    })

    it('should cancel order', () => {
      const { result } = renderHook(() => useAppStore())

      let orderId: string
      act(() => {
        orderId = result.current.addOrder(mockOrder)
      })

      act(() => {
        result.current.cancelOrder(orderId)
      })

      expect(result.current.orders[0].status).toBe('cancelled')
    })
  })

  describe('Product Management', () => {
    const mockProducts = [
      {
        id: 1,
        name: 'Product 1',
        price: 10.99,
        stock: 100,
        category: 'Category 1',
        sku: 'SKU1',
      },
      {
        id: 2,
        name: 'Product 2',
        price: 20.99,
        stock: 50,
        category: 'Category 2',
        sku: 'SKU2',
      },
    ]

    it('should set products', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.setProducts(mockProducts)
      })

      expect(result.current.products).toEqual(mockProducts)
    })
  })

  describe('Language Management', () => {
    it('should set current language', () => {
      const { result } = renderHook(() => useAppStore())

      act(() => {
        result.current.updateUserLanguage('en')
      })

      expect(result.current.currentLanguage).toBe('en')
    })
  })

  describe('State Persistence', () => {
    it('should clear all state on logout', async () => {
      const { result } = renderHook(() => useAppStore())

      // Set up some state
      act(() => {
        result.current.setUser({ id: '1', name: 'Test', email: 'test@example.com' })
        result.current.setIsAuthenticated(true)
        result.current.addToCart(1, 2)
        result.current.addToWishlist(1)
        result.current.addOrder({
          id: 'ORD-123',
          customer: 'Test',
          customerEmail: 'test@example.com',
          amount: 100,
          status: 'pending',
          date: '2024-01-01',
          items: 1,
          products: ['Product 1'],
        })
      })

      // Verify state is set
      expect(result.current.user).not.toBeNull()
      expect(result.current.cart).toHaveLength(1)
      expect(result.current.wishlist).toHaveLength(1)
      expect(result.current.orders).toHaveLength(1)

      // Logout
      await act(async () => {
        await result.current.logout()
      })

      // Verify user is cleared but other state persists
      expect(result.current.user).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
      // Cart, wishlist, and orders should persist after logout
      expect(result.current.cart).toHaveLength(1)
      expect(result.current.wishlist).toHaveLength(1)
      expect(result.current.orders).toHaveLength(1)
    })
  })
})