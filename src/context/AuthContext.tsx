import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { AuthState, User } from '@/types';
import { AuthService } from '@/services/api';
import { useSnackbar } from 'notistack';

// Action types
type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; token: string } }
  | { type: 'LOGIN_FAILURE' }
  | { type: 'LOGOUT' }
  | { type: 'SET_USER'; payload: User }
  | { type: 'SET_LOADING'; payload: boolean };

// Initial state
const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('authToken'),
  isAuthenticated: !!localStorage.getItem('authToken'),
  isLoading: false,
};

// Reducer function
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_START':
      return {
        ...state,
        isLoading: true,
      };

    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      };

    case 'LOGIN_FAILURE':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      };

    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      };

    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    default:
      return state;
  }
}

// Context type
interface AuthContextType {
  state: AuthState;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  verifyToken: () => Promise<void>;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider component
interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const { enqueueSnackbar } = useSnackbar();

  const login = async (username: string, password: string) => {
    try {
      dispatch({ type: 'LOGIN_START' });
      
      const response = await AuthService.login({ username, password });
      
      // Store token and user data
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify({ username }));
      
      // Get user details
      const user = await AuthService.verifyToken();
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user, token: response.token },
      });

      enqueueSnackbar('Login successful!', { variant: 'success' });
    } catch (error: any) {
      dispatch({ type: 'LOGIN_FAILURE' });
      const errorMessage = error.response?.data?.message || 'Login failed. Please try again.';
      enqueueSnackbar(errorMessage, { variant: 'error' });
      throw error;
    }
  };

  const register = async (username: string, password: string) => {
    try {
      dispatch({ type: 'LOGIN_START' });
      
      await AuthService.register({ username, password });
      
      // Auto-login after registration
      await login(username, password);
      
      enqueueSnackbar('Registration successful!', { variant: 'success' });
    } catch (error: any) {
      dispatch({ type: 'LOGIN_FAILURE' });
      const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
      enqueueSnackbar(errorMessage, { variant: 'error' });
      throw error;
    }
  };

  const logout = async () => {
    try {
      await AuthService.logout();
      dispatch({ type: 'LOGOUT' });
      enqueueSnackbar('Logged out successfully', { variant: 'info' });
    } catch (error) {
      // Even if logout fails on server, clear local state
      dispatch({ type: 'LOGOUT' });
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
    }
  };

  const verifyToken = async () => {
    try {
      if (!state.token) {
        return;
      }

      dispatch({ type: 'SET_LOADING', payload: true });
      
      const user = await AuthService.verifyToken();
      dispatch({ type: 'SET_USER', payload: user });
    } catch (error) {
      // Token is invalid, logout user
      dispatch({ type: 'LOGOUT' });
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Check for existing token on app start
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token && !state.user) {
      verifyToken();
    }
  }, []);

  const value: AuthContextType = {
    state,
    login,
    register,
    logout,
    verifyToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;