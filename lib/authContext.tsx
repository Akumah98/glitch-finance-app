import React, { createContext, useContext, useReducer, useEffect, ReactNode, useCallback } from 'react';
import { authService } from './authService';
import { TokenStorage } from './tokenStorage';
import type { User, AuthState, AuthAction, SignInData, SignUpData, AuthResponse } from './types/auth';

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<AuthResponse>;
  signUp: (firstName: string, lastName: string, email: string, password: string) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Auth reducer function to handle state updates
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'AUTH_ERROR':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
}

// AuthProvider component
const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check if user is logged in on initial load
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const token = await TokenStorage.getToken();
        if (token) {
          const user = await authService.getCurrentUser();
          dispatch({ type: 'AUTH_SUCCESS', payload: { user } });
        } else {
          dispatch({ type: 'LOGOUT' });
        }
      } catch (error) {
        console.error('Auth check error:', error);
        dispatch({ type: 'LOGOUT' });
      }
    };

    checkAuthStatus();
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResponse> => {
    dispatch({ type: 'AUTH_START' });
    try {
      const response = await authService.signIn({ email, password });
      if (response.token && response.user) {
        await TokenStorage.setToken(response.token, response.refreshToken || '');
        dispatch({ type: 'AUTH_SUCCESS', payload: { user: response.user } });
        return response;
      }
      throw new Error('Invalid response from server');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to sign in';
      dispatch({ type: 'AUTH_ERROR', payload: errorMessage });
      throw error;
    }
  }, []);

  const signUp = useCallback(async (firstName: string, lastName: string, email: string, password: string): Promise<AuthResponse> => {
    dispatch({ type: 'AUTH_START' });
    
    try {
      const response = await authService.signUp({ 
        firstName, 
        lastName, 
        email, 
        password 
      });

      if (response.token && response.user) {
        await TokenStorage.setToken(response.token, response.refreshToken || '');
        dispatch({ type: 'AUTH_SUCCESS', payload: { user: response.user } });
        return {
          success: true,
          message: 'Sign up successful',
          user: response.user,
          token: response.token,
          refreshToken: response.refreshToken
        };
      }
      
      throw new Error('Invalid response from server');
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to sign up';
      dispatch({ type: 'AUTH_ERROR', payload: errorMessage });
      throw error;
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authService.signOut();
      dispatch({ type: 'LOGOUT' });
    } catch (error) {
      console.error('Logout error:', error);
      dispatch({ type: 'LOGOUT' });
      throw error;
    }
  }, []);

  const clearError = useCallback((): void => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const value: AuthContextType = {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,
    signIn,
    signUp,
    logout,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// useAuth hook
const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export { AuthProvider, useAuth };
