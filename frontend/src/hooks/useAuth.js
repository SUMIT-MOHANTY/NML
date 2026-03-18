import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/**
 * Custom hook for accessing authentication context
 * @returns {Object} Auth context with user, token, methods and state
 */
const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  /**
   * Checks if the current user has a specific role
   * @param {string} role - The role to check
   * @returns {boolean} Whether user has the specified role
   */
  const hasRole = (role) => {
    return context.user?.role === role;
  };

  /**
   * Gets the authenticated user
   * @returns {Object|null} The user object or null if not authenticated
   */
  const getUser = () => context.user;

  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  const isAuthenticated = () => context.isAuthenticated;

  return {
    // State
    user: context.user,
    token: context.token,
    isAuthenticated: context.isAuthenticated,
    loading: context.loading,
    error: context.error,

    // Methods
    login: context.login,
    logout: context.logout,
    clearError: context.clearError,

    // Helper methods
    hasRole,
    getUser,
    checkIsAuthenticated: isAuthenticated,
  };
};

export default useAuth;
