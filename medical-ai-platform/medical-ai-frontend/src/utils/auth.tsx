/**
 * Authentication utilities
 */
import axios from 'axios';
import { AUTH_SETTINGS } from '../config';

// Store the auth token in localStorage
export const setAuthToken = (token: string): void => {
  try {
    // Assurer que le token est une chaîne valide
    if (!token || typeof token !== 'string') {
      console.error('Invalid token format:', token);
      return;
    }
    
    // Stocker le token dans localStorage
    localStorage.setItem(AUTH_SETTINGS.tokenKey, token);
    
    // Configurer l'en-tête d'autorisation pour les futures requêtes
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    // Log pour debugging
    console.log('Auth token stored successfully:', token.substring(0, 10) + '...');
    console.log('Axios headers configured with token');
  } catch (error) {
    console.error('Error storing auth token:', error);
  }
};

// Get the auth token from localStorage
export const getAuthToken = (): string | null => {
  try {
    const token = localStorage.getItem(AUTH_SETTINGS.tokenKey);
    // Log pour debugging
    console.log('Auth token retrieved:', token ? (token.substring(0, 10) + '...') : 'none');
    return token;
  } catch (error) {
    console.error('Error retrieving auth token:', error);
    return null;
  }
};

// Store user role in localStorage
export const setUserRole = (role: string): void => {
  try {
    if (!role || typeof role !== 'string') {
      console.error('Invalid role format:', role);
      return;
    }
    localStorage.setItem(AUTH_SETTINGS.userRoleKey, role);
    console.log('User role stored:', role);
  } catch (error) {
    console.error('Error storing user role:', error);
  }
};

// Get user role from localStorage
export const getUserRole = (): string | null => {
  try {
    const role = localStorage.getItem(AUTH_SETTINGS.userRoleKey);
    console.log('User role retrieved:', role || 'none');
    return role;
  } catch (error) {
    console.error('Error retrieving user role:', error);
    return null;
  }
};

// Store user ID in localStorage
export const setUserId = (id: string): void => {
  try {
    if (!id || typeof id !== 'string') {
      console.error('Invalid user ID format:', id);
      return;
    }
    localStorage.setItem(AUTH_SETTINGS.userIdKey, id);
    console.log('User ID stored:', id);
  } catch (error) {
    console.error('Error storing user ID:', error);
  }
};

// Get user ID from localStorage
export const getUserId = (): string | null => {
  try {
    const id = localStorage.getItem(AUTH_SETTINGS.userIdKey);
    console.log('User ID retrieved:', id || 'none');
    return id;
  } catch (error) {
    console.error('Error retrieving user ID:', error);
    return null;
  }
};

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  try {
    const token = getAuthToken();
    const isAuth = token !== null && token !== '';
    console.log('Authentication check:', isAuth);
    
    // Si nous avons un token mais pas d'en-tête Axios, configurer l'en-tête
    if (isAuth && !axios.defaults.headers.common['Authorization']) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      console.log('Axios headers re-configured with existing token');
    }
    
    return isAuth;
  } catch (error) {
    console.error('Error checking authentication:', error);
    return false;
  }
};

// Check if user has specific role
export const hasRole = (role: string): boolean => {
  try {
    const storedRole = getUserRole();
    const hasMatchingRole = storedRole === role;
    console.log('Role check for', role, ':', hasMatchingRole);
    return hasMatchingRole;
  } catch (error) {
    console.error('Error checking user role:', error);
    return false;
  }
};

// Clear all auth data from localStorage
export const clearAuth = (): void => {
  try {
    localStorage.removeItem(AUTH_SETTINGS.tokenKey);
    localStorage.removeItem(AUTH_SETTINGS.userRoleKey);
    localStorage.removeItem(AUTH_SETTINGS.userIdKey);
    localStorage.removeItem('ethAddress');
    localStorage.removeItem('user');
    
    // Supprimer l'en-tête d'autorisation
    delete axios.defaults.headers.common['Authorization'];
    console.log('Auth data cleared successfully');
  } catch (error) {
    console.error('Error clearing auth data:', error);
  }
};

// Configure l'intercepteur Axios pour ajouter le token d'authentification
export const setupAxiosInterceptors = (): void => {
  try {
    // Récupérer le token JWT existant
    const token = getAuthToken();
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      console.log('Axios interceptor configured with token');
    }
    
    // Intercepter les réponses pour gérer les erreurs d'authentification
    axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          console.log('Unauthorized response detected, clearing auth data');
          clearAuth();
          // Rediriger vers la page de connexion si nécessaire
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
    
    console.log('Axios interceptors setup complete');
  } catch (error) {
    console.error('Error setting up Axios interceptors:', error);
  }
}; 