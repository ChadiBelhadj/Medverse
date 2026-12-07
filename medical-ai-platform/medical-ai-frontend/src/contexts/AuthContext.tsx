import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getAuthToken, getUserRole, getUserId, clearAuth, setAuthToken, setupAxiosInterceptors } from '../utils/auth';
import axios from 'axios';

interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  profilePic?: string;
  role: 'patient' | 'doctor' | 'admin' | 'researcher';
  ethAddress?: string; // Add Ethereum address field
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (usernameOrAddress: string, password: string | 'metamask-auth') => Promise<void>;
  logout: () => void;
  register: (userData: Omit<User, 'id'> & { password: string }) => Promise<void>;
  connectMetaMask: () => Promise<string | null>;
  updateUser: (userData: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Setup Axios interceptors when the component mounts
  useEffect(() => {
    setupAxiosInterceptors();
  }, []);

  // Check if user is already logged in
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        // Check for token first
        const token = getAuthToken();
        if (token) {
          // Configure Axios with the token
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          console.log('Axios headers configured with existing token');
        }
        
        // Check for user in localStorage (preferred)
        const storedUser = localStorage.getItem('user');
        
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          console.log('Found stored user:', parsedUser);
          setUser(parsedUser);
        } else {
          // Check for legacy auth (token, userId, userRole)
          const userId = getUserId();
          const userRole = getUserRole();
          const ethAddress = localStorage.getItem('ethAddress');
          
          if (token && userId && userRole) {
            console.log('Found legacy auth data:', { token, userId, userRole });
            
            // Create user object from legacy auth
            const legacyUser: User = {
              id: userId,
              role: userRole as 'patient' | 'doctor' | 'admin' | 'researcher'
            };

            // Only add ethAddress if it's not null
            if (ethAddress) {
              legacyUser.ethAddress = ethAddress;
            }
            
            setUser(legacyUser);
            // Save in the new format
            localStorage.setItem('user', JSON.stringify(legacyUser));
          }
        }
      } catch (err) {
        console.error('Authentication error:', err);
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  // Connect to MetaMask
  const connectMetaMask = async (): Promise<string | null> => {
    try {
      if (window.ethereum) {
        // Request account access
        const accounts = await window.ethereum.request({ 
          method: 'eth_requestAccounts' 
        });
        
        if (accounts && accounts.length > 0) {
          return accounts[0];
        }
      } else {
        setError('MetaMask is not installed');
        throw new Error('MetaMask is not installed');
      }
    } catch (error: any) {
      setError(error.message || 'Failed to connect to MetaMask');
      throw error;
    }
    
    return null;
  };

  // Login function that supports both regular and MetaMask login
  const login = async (usernameOrAddress: string, password: string | 'metamask-auth') => {
    setLoading(true);
    setError(null);
    
    try {
      if (password === 'metamask-auth') {
        console.log('MetaMask login via AuthContext', usernameOrAddress);
        // This is called after successful MetaMask login in DoctorLogin component
        // The user data and token should already be stored
        
        const token = getAuthToken();
        const storedUser = localStorage.getItem('user');
        
        if (token && storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            console.log('Auth context updated with MetaMask user');
          } catch (parseError) {
            console.error('Error parsing stored user:', parseError);
          }
        }
      } else {
        // La véritable authentification est gérée dans les composants de login spécifiques
        console.log('AuthContext login called, but actual auth is handled in login components');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to login');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Method to explicitly update user data
  const updateUser = (userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    console.log('User data updated in AuthContext', userData);
  };

  // Logout function
  const logout = () => {
    setUser(null);
    // Clear all authentication data
    localStorage.removeItem('user');
    clearAuth();
    // Redirect to login page
    window.location.href = '/login';
  };

  // Register function
  const register = async (userData: Omit<User, 'id'> & { password: string }) => {
    setLoading(true);
    setError(null);
    
    try {
      // L'enregistrement réel est géré dans les composants d'inscription
      console.log('AuthContext register called, but actual registration is handled in signup components');
    } catch (err: any) {
      setError(err.message || 'Failed to register');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    register,
    connectMetaMask,
    updateUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Add Ethereum interface to Window object
declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (request: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
    };
  }
} 