import React, { createContext, useReducer, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

/**
 * Authentication Context
 */
export const AuthContext = createContext();

// Initial state for auth reducer
const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,
  error: null,
};

// Auth reducer for state management
const authReducer = (state, action) => {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        loading: true,
        error: null,
      };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: null,
      };
    case 'AUTH_FAILURE':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: action.payload,
      };
    case 'AUTH_LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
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
};

/**
 * Authentication Provider Component
 */
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  /**
   * Login user with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise} - Promise resolved on successful login
   */
  const login = useCallback(async (email, password) => {
    dispatch({ type: 'AUTH_START' });

    try {
      const data = await authAPI.login(email, password);

      // Store token and user in localStorage for persistence
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      dispatch({
        type: 'AUTH_SUCCESS',
        payload: { user: data.user, token: data.token },
      });

      return data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.error ||
        'Authentication failed. Please try again.';

      dispatch({
        type: 'AUTH_FAILURE',
        payload: errorMessage,
      });

      throw error;
    }
  }, []);

  /**
   * Logout user and clear authentication data
   */
  const logout = useCallback(() => {
    authAPI.logout();
    dispatch({ type: 'AUTH_LOGOUT' });
  }, []);

  /**
   * Clear authentication errors
   */
  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  /**
   * Check for existing authentication on component mount
   */
  const checkAuth = useCallback(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token && user) {
      try {
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: {
            token,
            user: JSON.parse(user),
          },
        });
      } catch (error) {
        // If stored data is corrupted, logout
        logout();
      }
    } else {
      dispatch({ type: 'AUTH_LOGOUT' });
    }
  }, [logout]);

  // Check authentication status on initial load
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Context value with state and methods
  const value = {
    ...state,
    login,
    logout,
    clearError,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
