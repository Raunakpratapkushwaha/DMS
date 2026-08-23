import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_LABELS } from '../../constants';
import { LogOut, Menu, ShieldCheck } from 'lucide-react';
import Button from '../common/Button';

export default function Header({ onToggleSidebar }) {
  const { currentUser, availableUsers, switchUser, logout } = useAuth();

  const getInitials = (name) => {
    if (!name) return 'OF';
    return name
      .split(' ')
      .filter((n) => !['Inspector', 'Sub-Inspector', 'ACP', 'DCP', 'Dr.', 'Adv.'].includes(n))
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'OF';
  };

  return (
    <header className="app-header">
      <div className="header-left">
        {/* Mobile sidebar toggle — CSS hides it on desktop */}
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={onToggleSidebar}
          id="mobile-sidebar-toggle"
          aria-label="Toggle navigation menu"
        >
          <Menu size={18} />
        </button>

        {/* System label */}
        <div className="header-title-meta">
          <span className="header-system-label">
            <ShieldCheck
              size={12}
              style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }}
            />
            National Case &amp; Evidence Records Registry
          </span>
        </div>
      </div>

      <div className="header-right">
        {/* Role / Persona Switcher for role-based testing */}
        <div
          className="flex items-center gap-2"
          title="Switch between operational personas for role-based testing"
        >
          <span
            style={{
              fontSize: '0.6875rem',
              fontWeight: 600,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
            }}
          >
            Active Persona:
          </span>
          <select
            className="role-switcher-select"
            value={currentUser?.id || ''}
            onChange={(e) => switchUser(e.target.value)}
            aria-label="Switch active officer persona"
          >
            {availableUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({ROLE_LABELS[u.role] || u.role})
              </option>
            ))}
          </select>
        </div>

        {/* Current User Identity Card */}
        {currentUser && (
          <div className="user-identity-card">
            <div className="user-avatar" title={`Badge ID: ${currentUser.badge}`}>
              {getInitials(currentUser.name)}
            </div>
            <div className="user-meta">
              <span className="user-name">{currentUser.name}</span>
              <span className="user-role-dept">
                {currentUser.badge} &bull; {currentUser.department}
              </span>
            </div>
          </div>
        )}

        {/* Sign out */}
        <Button
          variant="ghost"
          size="sm"
          onClick={logout}
          icon={LogOut}
          title="Sign out of secure session"
        >
          Sign Out
        </Button>
      </div>
    </header>
  );
}
