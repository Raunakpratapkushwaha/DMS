import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import StatusBadge from '../components/common/StatusBadge';
import { Navigate } from 'react-router-dom';
import { Users, Settings, UserPlus, Power, Shield } from 'lucide-react';
import { ROLES, ROLE_LABELS, DEPARTMENTS } from '../constants';
import { formatDate } from '../utils/formatters';

export default function AdminPage() {
  const { isSuperAdmin, currentUser } = useAuth();
  const { success, error: showError } = useNotification();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newUser, setNewUser] = useState({
    name: '', badge: '', email: '', role: ROLES.INVESTIGATING_OFFICER, department: DEPARTMENTS[0],
  });

  // Redirect if not admin
  if (!isSuperAdmin) {
    return <Navigate to="/" replace />;
  }

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await adminService.getUsers();
      setUsers(data);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { loadUsers(); }, []);

  const handleToggleActive = async (user) => {
    try {
      await adminService.updateUserStatus(user.id, !user.is_active);
      success(user.is_active ? 'Account Deactivated' : 'Account Activated', `${user.name}'s account has been updated.`);
      await loadUsers();
    } catch (err) {
      showError('Update Failed', err.message);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await adminService.createUser(newUser);
      success('User Created', `${newUser.name} has been registered.`);
      setShowCreateForm(false);
      setNewUser({ name: '', badge: '', email: '', role: ROLES.INVESTIGATING_OFFICER, department: DEPARTMENTS[0] });
      await loadUsers();
    } catch (err) {
      showError('Creation Failed', err.message);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'OF';
    return name.split(' ').filter(n => !['Inspector', 'ACP', 'DCP', 'Sub-Inspector'].includes(n)).map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'OF';
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">System Administration Panel</h1>
          <p className="page-description">
            Manage officer accounts, roles, departments, and system configuration. Super Administrator access only.
          </p>
        </div>
        <div className="page-actions">
          {activeTab === 'users' && (
            <button type="button" className="btn btn-primary" onClick={() => setShowCreateForm(true)}>
              <UserPlus size={14} />
              Register Officer
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: '20px' }}>
        <button className={`tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
          <Users size={13} style={{ marginRight: '5px', verticalAlign: 'middle' }} />
          Officer Accounts ({users.length})
        </button>
        <button className={`tab ${activeTab === 'config' ? 'active' : ''}`} onClick={() => setActiveTab('config')}>
          <Settings size={13} style={{ marginRight: '5px', verticalAlign: 'middle' }} />
          System Configuration
        </button>
      </div>

      {/* Create User Form */}
      {showCreateForm && (
        <div className="card" style={{ marginBottom: '16px' }}>
          <div className="card-header">
            <span className="card-title">Register New Officer Account</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowCreateForm(false)}>Cancel</button>
          </div>
          <div className="card-body">
            <form onSubmit={handleCreateUser}>
              <div className="two-col">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-control" value={newUser.name} onChange={e => setNewUser(p => ({ ...p, name: e.target.value }))} required placeholder="Inspector Vikram Singh" />
                </div>
                <div className="form-group">
                  <label className="form-label">Badge / Officer ID</label>
                  <input type="text" className="form-control" value={newUser.badge} onChange={e => setNewUser(p => ({ ...p, badge: e.target.value }))} required placeholder="DL-POL-4482" />
                </div>
                <div className="form-group">
                  <label className="form-label">Government Email</label>
                  <input type="email" className="form-control" value={newUser.email} onChange={e => setNewUser(p => ({ ...p, email: e.target.value }))} required placeholder="officer@police.gov.in" />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-control" value={newUser.role} onChange={e => setNewUser(p => ({ ...p, role: e.target.value }))}>
                    {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select className="form-control" value={newUser.department} onChange={e => setNewUser(p => ({ ...p, department: e.target.value }))}>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2" style={{ marginTop: '4px' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowCreateForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Register Officer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">Registered Officers & Personnel</span>
            <span className="text-xs text-muted">{users.length} accounts</span>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Officer</th>
                  <th>Badge ID</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>Loading...</td></tr>
                ) : users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-2" style={{ gap: '10px' }}>
                        <div className="user-row-avatar">{getInitials(u.name)}</div>
                        <div>
                          <div className="font-semibold text-xs" style={{ color: 'var(--text-primary)' }}>{u.name}</div>
                          <div className="text-xs text-muted">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="font-mono text-xs">{u.badge}</span></td>
                    <td><span className="text-xs">{ROLE_LABELS[u.role] || u.role}</span></td>
                    <td><span className="text-xs text-muted">{u.department}</span></td>
                    <td>
                      <StatusBadge status={u.is_active ? 'success' : 'closed'} />
                    </td>
                    <td>
                      {u.id !== currentUser?.id && (
                        <button
                          type="button"
                          className={`btn btn-sm ${u.is_active ? 'btn-danger' : 'btn-secondary'}`}
                          onClick={() => handleToggleActive(u)}
                        >
                          <Power size={12} />
                          {u.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Config Tab */}
      {activeTab === 'config' && (
        <div className="card">
          <div className="card-header"><span className="card-title">System Configuration</span></div>
          <div className="card-body">
            <div className="gov-alert gov-alert-info">
              <Shield size={16} />
              System configuration is managed through environment variables and server-side settings. Contact the System Administrator to modify core configuration.
            </div>
            <div style={{ marginTop: '20px' }}>
              {[
                { label: 'Backend API', value: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000' },
                { label: 'Storage Mode', value: 'Ceph/S3 Object Storage' },
                { label: 'OCR Engine', value: 'Tesseract OCR v5' },
                { label: 'AI Extraction', value: 'Ollama LLM (Local)' },
                { label: 'Auth Protocol', value: 'JWT OAuth2 (RS256)' },
                { label: 'Hash Algorithm', value: 'SHA-256 (Tamper-Evident)' },
                { label: 'Compliance', value: 'NIC / CCTNS Standards' },
              ].map(item => (
                <div className="info-row" key={item.label}>
                  <span className="info-label">{item.label}</span>
                  <span className="info-value font-mono text-xs" style={{ color: 'var(--primary-light)' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
