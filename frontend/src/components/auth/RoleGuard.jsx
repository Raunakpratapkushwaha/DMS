import React from 'react';
import { useAuth } from '../../context/AuthContext';

export default function RoleGuard({ roles = [], children, fallback = null }) {
  const { hasAnyRole } = useAuth();

  if (roles.length === 0 || hasAnyRole(roles)) {
    return children;
  }

  return fallback;
}
