import {
  ApiResponse,
  ApiErrorResponse,
  DatabaseQuery,
  DatabaseUpdateRequest,
  DatabaseUpdateResponse,
  DatabaseResponse
} from '@/types/api.types';

import {
  AuthCredentials,
  AuthResponse,
  AuthRegisterRequest,
  AuthRegisterResponse,
  AuthLoginRequest,
  AuthLoginResponse
} from '@/types/auth.types';

// Type declarations for custom environment variables
declare global {
  interface ImportMetaEnv {
    readonly VITE_APP_ENV?: string;
    readonly VITE_API_BASE_URL?: string;
    readonly VITE_API_TIMEOUT?: string;
  }
}

// Determine if we're in development or production
const isDevelopment = import.meta.env.DEV || import.meta.env.VITE_APP_ENV === 'development';
const isProduction = import.meta.env.PROD || import.meta.env.VITE_APP_ENV === 'production';

// API configuration based on environment
const getApiBaseUrl = () => {
  // If explicitly set, use it
  if (import.meta.env.VITE_API_BASE_URL) {
    // Check if it's a direct URL (contains http) or proxy path
    const url = import.meta.env.VITE_API_BASE_URL;
    if (url.startsWith('http')) {
      // For production with direct URLs, we need to use a proxy approach
      // until the backend API server has proper CORS headers
      console.warn('Direct API URL detected, but using proxy due to CORS limitations');
      return '/api';
    }
    return url;
  }
  
  // Auto-detect based on environment
  if (isDevelopment) {
    // Development: use proxy
    return '/api';
  } else {
    // Production: use proxy until backend CORS is fixed
    return '/api';
  }
};

const API_BASE_URL = getApiBaseUrl();
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT || '10000');

class ApiService {
  private baseURL: string;
  private sessionId: string | null = null;
  private authToken: string | null = null;

  constructor() {
    this.baseURL = API_BASE_URL;
    this.loadStoredAuth();
  }

  private loadStoredAuth() {
    this.sessionId = localStorage.getItem('api_session_id');
    this.authToken = localStorage.getItem('api_auth_token');
  }

  private saveAuth(sessionId?: string, token?: string) {
    if (sessionId) {
      this.sessionId = sessionId;
      localStorage.setItem('api_session_id', sessionId);
    }
    if (token) {
      this.authToken = token;
      localStorage.setItem('api_auth_token', token);
    }
  }

  private clearAuth() {
    this.sessionId = null;
    this.authToken = null;
    localStorage.removeItem('api_session_id');
    localStorage.removeItem('api_auth_token');
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
        
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    };

    // Add authorization header if we have a token (ALWAYS required for authenticated requests)
    // Ensure we have the latest token from localStorage if not in memory
    if (!this.authToken) {
      this.authToken = localStorage.getItem('api_auth_token');
    }
    
    if (this.authToken) {
      headers['Authorization'] = this.authToken;
    }

    // Configure request based on environment
    const fetchOptions: RequestInit = {
      ...options,
      headers,
      mode: 'cors',
    };

    // In development, use credentials for cookie-based auth
    // In production, avoid credentials to prevent CORS preflight issues
    if (isDevelopment) {
      fetchOptions.credentials = 'include';
    } else {
      // Production: avoid credentials to prevent CORS issues
      fetchOptions.credentials = 'omit';
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Extract session ID from response headers if present (development only)
      if (isDevelopment) {
        const setCookie = response.headers.get('set-cookie');
        if (setCookie) {
          const sessionMatch = setCookie.match(/PHPSESSID=([^;]+)/);
          if (sessionMatch) {
            this.saveAuth(sessionMatch[1]);
          }
        }
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Request failed:', response.status, response.statusText, errorText);
        return {
          success: false,
          error: `HTTP ${response.status}: ${response.statusText}${errorText ? ' - ' + errorText : ''}`,
        };
      }

      const responseText = await response.text();

      let data: T;
      try {
        data = JSON.parse(responseText) as T;
      } catch (parseError) {
        console.error('Failed to parse JSON response:', parseError);
        return {
          success: false,
          error: 'Invalid JSON response from server',
        };
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      console.error('Request error:', error);
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return {
            success: false,
            error: 'Request timeout',
          };
        }
        
        // Handle common CORS errors
        if (error.message.includes('CORS') || error.message.includes('cross-origin')) {
          return {
            success: false,
            error: isProduction 
              ? 'Server configuration issue - please contact support'
              : 'CORS error - check API configuration',
          };
        }
        
        // Handle network errors
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          return {
            success: false,
            error: isProduction
              ? 'Cannot connect to server'
              : 'Network error - check API server is running',
          };
        }
        
        return {
          success: false,
          error: error.message,
        };
      }
      return {
        success: false,
        error: 'Unknown error occurred',
      };
    }
  }

  async login(credentials: AuthCredentials): Promise<ApiResponse<AuthResponse>> {
    const response = await this.makeRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    if (response.success && response.data) {
      // Save auth data - handle both jwt and token fields
      const token = response.data.jwt || response.data.token;
      if (token) {
        this.saveAuth(undefined, token);
      }
      
      // Create a user object if we have user_id but no user
      if (response.data.user_id && !response.data.user) {
        response.data.user = {
          id: response.data.user_id,
          email: credentials.mail,
        };
      }
    }

    return response;
  }

  // PRD-specific register method
  async register(credentials: AuthRegisterRequest): Promise<ApiResponse<AuthRegisterResponse>> {
    const response = await this.makeRequest<AuthRegisterResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    return response;
  }

  // PRD-specific login method with exact response type
  async loginPRD(credentials: AuthLoginRequest): Promise<ApiResponse<AuthLoginResponse>> {
    const response = await this.makeRequest<ApiErrorResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    // SECURITY FIX: Check if response contains error field
    if (response.success && response.data) {
      // Check if API returned an error in the response body
      if (response.data.error === true || response.data.error || response.data.message === "Unauthorized") {
        return {
          success: false,
          error: response.data.message || 'Login failed'
        };
      }
      
      // Check if we have valid login response with jwt and user_id
      if (response.data.jwt && response.data.user_id) {
        // Save JWT token with Bearer prefix as required by PRD
        this.saveAuth(undefined, `Bearer ${response.data.jwt}`);
        
        return {
          success: true,
          data: response.data as AuthLoginResponse
        };
      } else {
        return {
          success: false,
          error: 'Invalid login response format'
        };
      }
    }

    return response as ApiResponse<AuthLoginResponse>;
  }

  async logout(): Promise<ApiResponse> {
    const response = await this.makeRequest('/auth/logout', {
      method: 'POST',
    });

    // Clear stored auth regardless of response
    this.clearAuth();

    return response;
  }

  // Password reset step 1: Request reset code
  async requestPasswordReset(email: string): Promise<ApiResponse<{ message: string }>> {
    return this.makeRequest<{ message: string }>('/auth/resetPassword', {
      method: 'POST',
      body: JSON.stringify({ mail: email }),
    });
  }

  // Password reset step 2: Reset password with code
  async resetPassword(email: string, resetCode: string, newPassword: string): Promise<ApiResponse<{ message: string }>> {
    return this.makeRequest<{ message: string }>('/auth/resetPassword2', {
      method: 'POST',
      body: JSON.stringify({
        mail: email,
        resetCode: resetCode,
        newPassword: newPassword
      }),
    });
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, {
      method: 'GET',
    });
  }

  async post<T>(endpoint: string, data: unknown): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data: unknown): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async patch<T>(endpoint: string, data: unknown): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, {
      method: 'DELETE',
    });
  }

  isAuthenticated(): boolean {
    // In development, check for session ID or token
    // In production, only check for auth token
    const hasToken = isDevelopment 
      ? !!(this.sessionId || this.authToken)
      : !!this.authToken;

    return hasToken;
  }

  getSessionId(): string | null {
    return this.sessionId;
  }

  getAuthToken(): string | null {
    return this.authToken;
  }

  setAuthToken(token: string | null): void {
    this.authToken = token;
    if (token) {
      localStorage.setItem('api_auth_token', token);
    } else {
      localStorage.removeItem('api_auth_token');
    }
  }

  // Database operations for /data endpoints
  async queryDatabase<T>(table: string, query: DatabaseQuery = {}): Promise<DatabaseResponse<T>> {
    try {
      const response = await this.makeRequest<T[]>(`/data/${table}`, {
        method: 'POST',
        body: JSON.stringify(query),
      });

      if (response.success && Array.isArray(response.data)) {
        return {
          success: true,
          data: response.data,
          total: response.data.length,
        };
      }

      return {
        success: false,
        error: response.error || 'Database query failed',
      };
    } catch (error) {
      console.error('Database query error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown database error',
      };
    }
  }

  // Update database record by ID
  async updateRecord<T = DatabaseUpdateResponse>(
    table: string, 
    id: string | number, 
    updateData: DatabaseUpdateRequest
  ): Promise<ApiResponse<T[]>> {
    try {
      const response = await this.makeRequest<T[]>(`/data/${table}/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });

      return response;
    } catch (error) {
      console.error('Database update error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown database update error',
      };
    }
  }

  // Create database record  
  async createRecord<T = DatabaseUpdateResponse>(
    table: string,
    createData: DatabaseUpdateRequest
  ): Promise<ApiResponse<T[]>> {
    try {
      const response = await this.makeRequest<T[]>(`/data/${table}`, {
        method: 'PUT',
        body: JSON.stringify(createData),
      });

      return response;
    } catch (error) {
      console.error('Database create error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown database create error',
      };
    }
  }

  // Delete database record
  async deleteRecord<T = unknown>(table: string, id: string | number): Promise<ApiResponse<T[]>> {
    try {
      const response = await this.makeRequest<T[]>(`/data/${table}/${id}`, {
        method: 'DELETE',
      });

      return response;
    } catch (error) {
      console.error('Database delete error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown database delete error',
      };
    }
  }

  
  // Helper method to get specific record by ID
  async getById<T>(table: string, id: string | number): Promise<DatabaseResponse<T>> {
    return this.queryDatabase<T>(table, {
      where: { id },
      limit: 1,
    });
  }
}

export const apiService = new ApiService();

// Re-export types for backward compatibility
export type { ApiResponse, DatabaseQuery, DatabaseResponse } from '@/types/api.types';
export type { AuthCredentials, AuthResponse, AuthLoginRequest, AuthLoginResponse } from '@/types/auth.types';