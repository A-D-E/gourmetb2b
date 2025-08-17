import { ToastProps, ToastActionElement } from "@/components/ui/toast";
import React from "react";

// ============= Core Application Types =============

export interface User {
  id: string;
  userShopId?: string; // e.g., "MB7"
  email: string;
  name: string;
  isAuthenticated: boolean;
  language?: string;
  // Profildaten
  company?: string;
  phone?: string;
  website?: string;
  taxId?: string;
  // Standardlieferadresse
  address?: {
    street: string;
    houseNumber: string;
    zipCode: string;
    city: string;
    country: string;
  };
}

export interface Address {
  street: string;
  houseNumber: string;
  zipCode: string;
  city: string;
  country: string;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  unit: string;
  description: string;
  image?: string;
  status: string;
  supplier: string;
  lastOrdered: string;
}

export interface Order {
  id: string;
  customer: string;
  customerEmail: string;
  amount: number;
  status: string;
  date: string;
  items: number;
  products: string[];
  contactPerson?: string;
  phone?: string;
  deliveryAddress?: Address;
}

export interface WishlistItem {
  productId: number;
  dateAdded: string;
}

export interface CartItem {
  productId: number;
  quantity: number;
}

// ============= Component Props Types =============

export interface ProductCardProps {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  inStock: boolean;
  isWishlisted?: boolean;
  onAddToCart?: (productId: string) => void;
  onToggleWishlist?: (productId: string) => void;
}

export interface CheckoutProcessProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderComplete: () => void;
  cartItems: CartItem[];
  totalAmount: number;
  totalItems: number;
}

// ============= Store Types =============

export interface AppState {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  
  // Data
  orders: Order[];
  products: Product[];
  wishlist: WishlistItem[];
  cart: CartItem[];
  
  // UI State
  sidebarCollapsed: boolean;
  currentLanguage: string;
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  setUser: (user: User | null) => void;
  setIsAuthenticated: (isAuthenticated: boolean) => void;
  updateUserLanguage: (language: string) => void;
  updateUser: (updates: Partial<User>) => void;
  addToCart: (productId: number, quantity?: number) => void;
  removeFromCart: (productId: number) => void;
  updateCartQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  addToWishlist: (productId: number) => void;
  removeFromWishlist: (productId: number) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  addOrder: (order: Omit<Order, 'id'>) => string;
  updateOrderStatus: (orderId: string, status: string) => void;
  cancelOrder: (orderId: string) => void;
  setProducts: (products: Product[]) => void;
}

// ============= Toast Types =============

export type ToasterToast = ToastProps & {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: ToastActionElement;
}

export type ActionType = {
  ADD_TOAST: "ADD_TOAST";
  UPDATE_TOAST: "UPDATE_TOAST";
  DISMISS_TOAST: "DISMISS_TOAST";
  REMOVE_TOAST: "REMOVE_TOAST";
}

export type Action =
  | {
      type: ActionType["ADD_TOAST"];
      toast: ToasterToast;
    }
  | {
      type: ActionType["UPDATE_TOAST"];
      toast: Partial<ToasterToast>;
    }
  | {
      type: ActionType["DISMISS_TOAST"];
      toastId?: ToasterToast["id"];
    }
  | {
      type: ActionType["REMOVE_TOAST"];
      toastId?: ToasterToast["id"];
    }

export interface ToastState {
  toasts: ToasterToast[];
}

export type Toast = Omit<ToasterToast, "id">;

// ============= PDF Export Types =============

export interface PDFProduct {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
}

export interface PDFOrder {
  id: string;
  customer: string;
  customerEmail: string;
  amount: number;
  status: string;
  date: string;
  items: number;
  products: string[];
  contactPerson?: string;
  phone?: string;
  deliveryAddress?: Address;
}