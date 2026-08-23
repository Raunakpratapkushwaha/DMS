import { INITIAL_USERS } from '../data/mockData';
import { logAuditEvent } from './auditService';
import api from './api';

const USERS_KEY = 'dms_users';
const CURRENT_USER_KEY = 'dms_current_user';
const TOKEN_KEY = 'dms_access_token';

export function getStoredUsers() {
  const data = localStorage.getItem(USERS_KEY);
  if (!data) {
    localStorage.setItem(USERS_KEY, JSON.stringify(INITIAL_USERS));
    return INITIAL_USERS;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_USERS;
  }
}

export function saveStoredUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export const authService = {
  getCurrentUser: () => {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    if (!data) return INITIAL_USERS[0]; // Default to Officer Vikram Singh for instant dev access
    try {
      return JSON.parse(data);
    } catch {
      return INITIAL_USERS[0];
    }
  },

  getToken: () => {
    return localStorage.getItem(TOKEN_KEY) || 'mock_jwt_token_auth_dms_2026';
  },

  login: async (email, password) => {
    // Attempt real API if available
    try {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);
      const res = await api.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
      if (res.data && res.data.access_token) {
        localStorage.setItem(TOKEN_KEY, res.data.access_token);
        const meRes = await api.get('/auth/me');
        const user = meRes.data;
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
        logAuditEvent({
          action: 'LOGIN',
          result: 'SUCCESS',
          details: { method: 'API_OAUTH2', email },
        });
        return { user, token: res.data.access_token };
      }
    } catch {
      // Fallback to local authentication
    }

    const users = getStoredUsers();
    const foundUser = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!foundUser) {
      logAuditEvent({
        action: 'UNAUTHORIZED_ATTEMPT',
        result: 'DENIED',
        details: { attempted_email: email, reason: 'User record does not exist' },
      });
      throw new Error('Invalid department credentials or unregistered officer ID.');
    }

    if (!foundUser.is_active) {
      throw new Error('This officer account has been deactivated by the System Administrator.');
    }

    const mockToken = `mock_jwt_token_${foundUser.id}_${Date.now()}`;
    localStorage.setItem(TOKEN_KEY, mockToken);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(foundUser));

    logAuditEvent({
      user_id: foundUser.id,
      user_name: foundUser.name,
      user_role: foundUser.role,
      user_department: foundUser.department,
      action: 'LOGIN',
      result: 'SUCCESS',
      details: { badge: foundUser.badge, department: foundUser.department },
    });

    return { user: foundUser, token: mockToken };
  },

  switchUser: (userId) => {
    const users = getStoredUsers();
    const foundUser = users.find((u) => u.id === userId);
    if (foundUser) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(foundUser));
      const mockToken = `mock_jwt_token_${foundUser.id}_${Date.now()}`;
      localStorage.setItem(TOKEN_KEY, mockToken);
      logAuditEvent({
        user_id: foundUser.id,
        user_name: foundUser.name,
        user_role: foundUser.role,
        user_department: foundUser.department,
        action: 'LOGIN',
        result: 'SUCCESS',
        details: { note: 'Role-switched in secure terminal session', badge: foundUser.badge },
      });
      return foundUser;
    }
    return null;
  },

  logout: () => {
    const user = authService.getCurrentUser();
    if (user) {
      logAuditEvent({
        user_id: user.id,
        user_name: user.name,
        user_role: user.role,
        user_department: user.department,
        action: 'LOGOUT',
        result: 'SUCCESS',
        details: { session: 'Normal officer signout' },
      });
    }
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
  },
};
