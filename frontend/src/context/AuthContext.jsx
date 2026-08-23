import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, getStoredUsers } from '../services/authService';
import { ROLES } from '../constants';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => authService.getCurrentUser());
  const [token, setToken] = useState(() => authService.getToken());
  const [loading, setLoading] = useState(false);
  const [availableUsers, setAvailableUsers] = useState(() => getStoredUsers());

  const refreshUsers = useCallback(() => {
    setAvailableUsers(getStoredUsers());
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { user, token: jwtToken } = await authService.login(email, password);
      setCurrentUser(user);
      setToken(jwtToken);
      refreshUsers();
      return user;
    } finally {
      setLoading(false);
    }
  };

  const switchUser = (userId) => {
    const switched = authService.switchUser(userId);
    if (switched) {
      setCurrentUser(switched);
      setToken(authService.getToken());
      refreshUsers();
    }
    return switched;
  };

  const logout = () => {
    authService.logout();
    setCurrentUser(null);
    setToken(null);
  };

  // RBAC Helpers
  const hasRole = (role) => {
    if (!currentUser) return false;
    if (currentUser.role === ROLES.SUPER_ADMIN) return true; // Super admin has full privileges
    return currentUser.role === role;
  };

  const hasAnyRole = (roles = []) => {
    if (!currentUser) return false;
    if (currentUser.role === ROLES.SUPER_ADMIN) return true;
    return roles.includes(currentUser.role);
  };

  const isSuperAdmin = currentUser?.role === ROLES.SUPER_ADMIN || currentUser?.role === ROLES.SYSTEM_ADMIN;
  const isReviewer = currentUser?.role === ROLES.REVIEWING_OFFICER || currentUser?.role === ROLES.SUPERVISOR || isSuperAdmin;
  const isInvestigator = currentUser?.role === ROLES.INVESTIGATING_OFFICER || isSuperAdmin;
  const isProsecutor = currentUser?.role === ROLES.PROSECUTOR || currentUser?.role === ROLES.LEGAL_OFFICER || isSuperAdmin;

  const value = {
    currentUser,
    token,
    loading,
    availableUsers,
    login,
    switchUser,
    logout,
    refreshUsers,
    hasRole,
    hasAnyRole,
    isSuperAdmin,
    isReviewer,
    isInvestigator,
    isProsecutor,
    isAuthenticated: !!currentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
