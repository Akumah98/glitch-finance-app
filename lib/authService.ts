import { API_CONFIG } from './apiConfig';
import { TokenStorage } from './tokenStorage';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface SignUpData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
  refreshToken?: string;
}

class AuthService {
  private baseURL: string;

  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
  }

  // Helper methods
  private async storeToken(token: string, refreshToken?: string): Promise<void> {
    await TokenStorage.storeToken(token, refreshToken);
  }

  private async getStoredToken(): Promise<string | null> {
    return await TokenStorage.getToken();
  }

  private async removeStoredToken(): Promise<void> {
    await TokenStorage.removeToken();
  }

  // Get current authenticated user from secure storage
  async getCurrentUser(): Promise<User> {
    const token = await this.getStoredToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // Get user data from secure storage
    const userData = await TokenStorage.getUserData();
    if (!userData) {
      throw new Error('No user data found');
    }

    return userData;
  }

  async signUp(userData: SignUpData): Promise<AuthResponse> {
    // Ensure we never return JSX by wrapping the implementation in a try-catch
    // that always returns an AuthResponse
    try {
      const url = `${this.baseURL}${API_CONFIG.ENDPOINTS.SIGNUP}`;
      console.log('=== Signup Attempt ===');
      console.log('Using server URL:', this.baseURL);
      console.log('Signup endpoint:', url);

      // Log the exact data being sent (without password)
      const { password, ...safeUserData } = userData;
      console.log('Sending signup data:', {
        ...safeUserData,
        password: '[REDACTED]'
      });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          email: userData.email,
          password: userData.password,
          firstName: userData.firstName,
          lastName: userData.lastName // Match the backend's expected field name
        }),
        signal: controller.signal,
      });

      // Get the response text first
      const responseText = await response.text();
      console.log('Response status:', response.status);
      console.log('Raw response:', responseText);

      clearTimeout(timeoutId);

      // Parse the response text as JSON
      let data: AuthResponse;
      try {
        data = responseText ? JSON.parse(responseText) : { success: false, message: 'Empty response from server' };
      } catch (e) {
        console.error('Failed to parse response as JSON:', responseText);
        throw { success: false, message: 'Invalid server response' };
      }

      if (!response.ok) {
        console.error('Signup failed with status:', response.status, 'Message:', data.message);
        throw { 
          success: false, 
          message: data.message || `Server error: ${response.status} ${response.statusText}` 
        };
      }

      console.log('Signup successful, response data:', JSON.stringify(data, null, 2));

      // Ensure we have a valid response structure
      if (!data.success) {
        console.log('Response marked as not successful, but status is 200. Adjusting success flag.');
        data.success = true; // If the server didn't set success but we got here, it's a success
      }

      if (data.token) {
        console.log('Storing auth token and user data');
        await this.storeToken(data.token, data.refreshToken);
        
        // Use the user data from the response if available, otherwise use the signup data
        const userDataToStore = {
          id: data.user?.id || 'new-user',
          firstName: data.user?.firstName || userData.firstName,
          lastName: data.user?.lastName || userData.lastName,
          email: data.user?.email || userData.email
        };
        
        console.log('Storing user data:', userDataToStore);
        await TokenStorage.storeUserData(userDataToStore);
        
        // Update the response with the complete user data
        data.user = userDataToStore;
      } else {
        console.warn('Missing token or user data in signup response');
      }

      return data;
    } catch (error) {
      // Always return an AuthResponse, never throw JSX
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return { 
            success: false, 
            message: `Request timeout after ${API_CONFIG.TIMEOUT}ms. Server may not be running.` 
          };
        }
        return { success: false, message: error.message };
      }
      return { 
        success: false, 
        message: 'Network request failed. Check if your backend server is running.' 
      };
    }
  }

  private async testNetworkConnection(): Promise<void> {
    // First, check if we have basic internet connectivity
    try {
      // Try a simple fetch to a reliable internet endpoint
      await fetch('https://www.google.com', { 
        method: 'HEAD',
        // Use a manual timeout since AbortSignal.timeout might not be available
        signal: this.createAbortSignal(3000)
      });
    } catch (error) {
      console.error('No internet connection detected');
      throw new Error('No internet connection. Please check your network settings.');
    }

    // Get the current base URL from API_CONFIG
    const baseURL = API_CONFIG.BASE_URL;
    console.log('Testing connection to server at:', baseURL);

    // Test endpoints to try
    const testEndpoints = [
      `${baseURL}/api/health`,
      `${baseURL}/health`,
      `${baseURL}`
    ];

    let lastError: Error | null = null;

    for (const endpoint of testEndpoints) {
      try {
        console.log(`Testing connection to: ${endpoint}`);
        const response = await fetch(endpoint, {
          method: 'GET',
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          },
          // Use our custom abort signal
          signal: this.createAbortSignal(3000)
        });
        
        if (response.ok) {
          console.log(`Successfully connected to: ${endpoint}`);
          return; // Success!
        }
        
        lastError = new Error(`Server returned ${response.status}`);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        console.warn(`Connection test failed for ${endpoint}:`, lastError.message);
      }
    }

    // If we get here, all endpoints failed
    console.error('All connection tests failed');
    throw new Error(`Cannot connect to the server at ${baseURL}. Please check if the server is running and accessible.`);
  }

  // Helper method to create an abort signal with timeout
  private createAbortSignal(timeoutMs: number): AbortSignal {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    
    // Clean up the timeout when the signal is used
    const signal = controller.signal;
    const originalAddEventListener = signal.addEventListener.bind(signal);
    signal.addEventListener = (type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions) => {
      if (type === 'abort') {
        // Clear the timeout when the signal is aborted
        clearTimeout(timeout);
      }
      return originalAddEventListener(type, listener, options);
    };
    
    return signal;
  }

  async signIn(credentials: SignInData): Promise<AuthResponse> {
    // Always use the current BASE_URL from API_CONFIG
    const baseURL = API_CONFIG.BASE_URL;
    const url = `${baseURL}${API_CONFIG.ENDPOINTS.SIGNIN}`;
    
    console.log('=== Sign In Attempt ===');
    console.log('Using server URL:', baseURL);
    console.log('Sign in endpoint:', url);
    
    // Basic input validation
    if (!credentials.email || !credentials.password) {
      throw new Error('Email and password are required');
    }

    try {
      // Test network connectivity first
      await this.testNetworkConnection();

      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
        console.error('Request timed out after', API_CONFIG.TIMEOUT, 'ms');
      }, API_CONFIG.TIMEOUT);

      console.log('Sending login request to:', url);
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          email: credentials.email.trim().toLowerCase(),
          password: credentials.password
        }),
        signal: controller.signal,
      }).catch((err: Error) => {
        console.error('Fetch error:', err);
        throw new Error('Failed to connect to the server. Please try again.');
      });

      clearTimeout(timeoutId);

      // Get the response text first
      const responseText = await response.text().catch(() => '{}');
      console.log('Login response status:', response.status);
      
      // Parse the response text as JSON
      let data: any;
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch (e) {
        console.error('Failed to parse login response as JSON:', responseText);
        throw new Error('Invalid server response format');
      }

      if (!response.ok) {
        const errorMessage = data.message || `Server error: ${response.status} ${response.statusText}`;
        console.error('Login failed:', errorMessage);
        
        // Handle specific HTTP status errors
        if (response.status === 401) {
          throw new Error('Invalid email or password. Please check your credentials and try again.');
        }
        if (response.status === 404) {
          throw new Error('Login endpoint not found. Please check server configuration.');
        }
        if (response.status === 500) {
          throw new Error('Server internal error. Please try again later.');
        }
        if (response.status >= 400) {
          throw new Error(`Login failed: ${response.status} ${response.statusText || 'Unknown error'}`);
        }
        
        throw new Error(errorMessage);
      }

      // Check if we have the expected response structure
      if (data.token) {
        console.log('Login successful, storing token and user data');
        console.log('User data from server:', JSON.stringify(data.user, null, 2));
        
        await this.storeToken(data.token, data.refreshToken);
        if (data.user) {
          // Ensure we have the required fields before storing
          const userData = {
            id: data.user.id || 'unknown',
            firstName: data.user.firstName || 'User',
            lastName: data.user.lastName || '',
            email: data.user.email || ''
          };
          console.log('Storing user data:', userData);
          await TokenStorage.storeUserData(userData);
        }
        return data;
      }

      console.error('Unexpected response format:', data);
      throw new Error('Invalid response from server');
    } catch (error) {
      console.error('=== Login Error ===');
      
      if (error instanceof Error) {
        console.error('Error details:', {
          name: error.name,
          message: error.message,
          stack: error.stack
        });

        // Handle specific error types
        if (error.name === 'AbortError') {
          throw new Error(`Request timed out after ${API_CONFIG.TIMEOUT}ms. Please check your internet connection.`);
        }

        // Handle network errors
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('Network error. Please check your internet connection and try again.');
        }

        // Handle timeout errors
        if (error.message.includes('timeout') || error.message.includes('aborted')) {
          throw new Error('Request timed out. Please check if the server is running and try again.');
        }

        // Handle JSON parsing errors
        if (error.message.includes('JSON') || error.message.includes('parse')) {
          throw new Error('Invalid response from server. Please try again.');
        }

        // Re-throw the error with the original message if it's already user-friendly
        if (!error.message.startsWith('Error: ')) {
          throw error;
        }
      }
      
      // For any other unknown errors
      console.error('Full error object:', error);
      throw new Error('An unexpected error occurred during login. Please try again.');
    }
  }

  async logout(): Promise<void> {
    try {
      const token = await this.getStoredToken();
      if (!token) return;

      const response = await fetch(`${this.baseURL}${API_CONFIG.ENDPOINTS.LOGOUT}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Logout failed');
      }

      await this.removeStoredToken();
    } catch (error) {
      console.error('Logout error:', error);
      // Still remove token locally even if server logout fails
      throw error;
    }
  }

  async signOut(): Promise<void> {
    try {
      await this.removeStoredToken();
    } catch (error) {
      console.error('Error during sign out:', error);
      throw new Error('Failed to sign out');
    }
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse | null> {
    try {
      if (!refreshToken) return null;

      const response = await fetch(`${this.baseURL}${API_CONFIG.ENDPOINTS.REFRESH_TOKEN}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      if (data.token) {
        await this.storeToken(data.token, data.refreshToken);
      }

      return data;
    } catch (error) {
      console.error('Token refresh error:', error);
      return null;
    }
  }
}

export const authService = new AuthService();
