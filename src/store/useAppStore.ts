import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { User, Order, Product, WishlistItem, CartItem, AppState } from '@/types';
import { apiService } from '@/services/api';

const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set, get) => ({
      // Initial state
      user: null,
      isAuthenticated: false,
      orders: [],
      products: [],
      wishlist: [],
      cart: [],
      sidebarCollapsed: false,
      currentLanguage: 'de',
      
      // Actions
      login: async (email: string, password: string) => {
        try {
          const response = await apiService.loginPRD({
            mail: email,
            password: password
          });

          if (response.success && response.data) {
            const user: User = {
              id: response.data.user_id,
              email: email,
              name: email.split('@')[0], // Extract name from email
              isAuthenticated: true,
              language: 'de',
              company: '',
              phone: '',
              address: {
                street: '',
                houseNumber: '',
                zipCode: '',
                city: '',
                country: 'Deutschland'
              }
            };
            
            set({ user, isAuthenticated: true });
            return true;
          }
          return false;
        } catch (error) {
          console.error('Login error:', error);
          return false;
        }
      },
      
      logout: async () => {
        try {
          await apiService.logout();
        } catch (error) {
          console.error('Logout error:', error);
        }
        set({ user: null, isAuthenticated: false });
      },
      
      setUser: (user: User | null) => {
        set({ user });
      },
      
      setIsAuthenticated: (isAuthenticated: boolean) => {
        set({ isAuthenticated });
      },
      
      updateUserLanguage: (language: string) => {
        set((state) => ({
          currentLanguage: language,
          user: state.user ? { ...state.user, language } : null
        }));
      },
      
      updateUser: (updates: Partial<User>) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null
        }));
      },
      
      addToCart: (productId: number, quantity: number = 1) => {
        console.log('addToCart called with:', { productId, quantity });
        set((state) => {
          console.log('Current cart state:', state.cart);
          const existingItem = state.cart.find(item => item.productId === productId);
          console.log('Existing item found:', existingItem);
          if (existingItem) {
            const newCart = state.cart.map(item =>
              item.productId === productId
                ? { ...item, quantity: item.quantity + quantity }
                : item
            );
            console.log('Updated cart (existing item):', newCart);
            return {
              cart: newCart
            };
          } else {
            const newCart = [...state.cart, { productId, quantity }];
            console.log('Updated cart (new item):', newCart);
            return {
              cart: newCart
            };
          }
        });
      },
      
      removeFromCart: (productId: number) => {
        set((state) => ({
          cart: state.cart.filter(item => item.productId !== productId)
        }));
      },
      
      updateCartQuantity: (productId: number, quantity: number) => {
        set((state) => ({
          cart: state.cart.map(item =>
            item.productId === productId
              ? { ...item, quantity }
              : item
          )
        }));
      },
      
      clearCart: () => {
        set({ cart: [] });
      },
      
      addToWishlist: (productId: number) => {
        set((state) => {
          const isAlreadyInWishlist = state.wishlist.some(item => item.productId === productId);
          if (!isAlreadyInWishlist) {
            return {
              wishlist: [...state.wishlist, { productId, dateAdded: new Date().toISOString() }]
            };
          }
          return state;
        });
      },
      
      removeFromWishlist: (productId: number) => {
        set((state) => ({
          wishlist: state.wishlist.filter(item => item.productId !== productId)
        }));
      },
      
      setSidebarCollapsed: (collapsed: boolean) => {
        set({ sidebarCollapsed: collapsed });
      },
      
      addOrder: (orderData: Omit<Order, 'id'>) => {
        const orderId = Math.random().toString(36).substr(2, 9);
        const newOrder: Order = {
          ...orderData,
          id: orderId,
        };
        
        set((state) => ({
          orders: [newOrder, ...state.orders]
        }));
        
        return orderId;
      },
      
      updateOrderStatus: (orderId: string, status: string) => {
        set((state) => ({
          orders: state.orders.map(order =>
            order.id === orderId ? { ...order, status } : order
          )
        }));
      },
      
      
      setProducts: (products: Product[]) => {
        set({ products });
      },
      
      cancelOrder: (orderId: string) => {
        set((state) => ({
          orders: state.orders.map(order =>
            order.id === orderId ? { ...order, status: 'cancelled' } : order
          )
        }));
      },
    }),
      {
        name: 'gourmet-b2b-store',
        partialize: (state) => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
          cart: state.cart,
          wishlist: state.wishlist,
          currentLanguage: state.currentLanguage,
          sidebarCollapsed: state.sidebarCollapsed,
          products: state.products,
          orders: state.orders,
        }),
      }
    ),
    {
      name: 'GourmetB2BStore', // Name shown in Redux DevTools
    }
  )
);

export { useAppStore };