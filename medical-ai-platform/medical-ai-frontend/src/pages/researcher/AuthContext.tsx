// src/pages/researcher/AuthContext.tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';

// Define types for user and auth context
export interface User {
  id: string;
  name: string;
  email: string;
  // Add other user properties as needed
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

// Create the context with a default value
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Custom hook to use the auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export interface AuthProviderProps {
  children: ReactNode;
}

// Provider component
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // Mock login function
  const login = async (email: string, password: string): Promise<void> => {
    // In a real app, you would call an API here
    // This is just a mock implementation
    const mockUser: User = {
      id: '1',
      name: 'Research User',
      email: email,
    };
    
    setUser(mockUser);
  };

  // Logout function
  const logout = (): void => {
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Export default to ensure it's a proper module
export default AuthContext;