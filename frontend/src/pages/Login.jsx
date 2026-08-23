import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { ROLE_LABELS } from '../constants';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { Shield, Lock, AlertTriangle, UserCheck } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, availableUsers } = useAuth();
  const { success, error: showError } = useNotification();

  const [email, setEmail] = useState('vikram.singh@police.gov.in');
  const [password, setPassword] = useState('GovSecure@2026');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname || '/';

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      success('Authentication Successful', `Welcome Officer ${user.name}. Secure session established.`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify government credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickSelect = (userEmail) => {
    setEmail(userEmail);
    setPassword('GovSecure@2026');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#090e17',
        color: '#f8fafc',
        padding: '1.5rem',
      }}
    >
      {/* Top Advisory Banner */}
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          padding: '0.65rem 1rem',
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          borderRadius: 'var(--radius-sm)',
          marginBottom: '1rem',
          fontSize: '0.75rem',
          color: '#cbd5e1',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}
      >
        <AlertTriangle size={16} color="#fbbf24" style={{ flexShrink: 0 }} />
        <span>
          <strong>RESTRICTED GOVERNMENT PORTAL:</strong> Unauthorized access or tampering with official law enforcement records is a criminal offense.
        </span>
      </div>

      {/* Main Login Card */}
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          backgroundColor: '#0f172a',
          border: '1px solid #1e293b',
          borderRadius: 'var(--radius-sm)',
          padding: '2rem',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
        }}
      >
        {/* Brand Identification */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              margin: '0 auto 0.75rem',
              backgroundColor: '#1e3a5f',
              color: '#60a5fa',
              borderRadius: 'var(--radius-xs)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid #3b82f6',
            }}
          >
            <Shield size={26} />
          </div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', letterSpacing: '0.02em' }}>
            Secure Document Management System
          </h1>
          <p style={{ fontSize: '0.8125rem', color: '#94a3b8', marginTop: '0.25rem' }}>
            National Law Enforcement & Judicial Evidence Registry
          </p>
        </div>

        {error && (
          <div className="gov-alert gov-alert-danger" style={{ marginBottom: '1.25rem' }}>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label" style={{ color: '#cbd5e1' }}>
              Government Email ID / Badge Login
            </label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="officer@police.gov.in"
              required
              style={{ backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ color: '#cbd5e1' }}>
              Cryptographic Token / Password
            </label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155' }}
            />
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              className="w-full"
              size="lg"
              icon={Lock}
            >
              Authenticate & Enter Secure Vault
            </Button>
          </div>
        </form>

        {/* Quick Persona Demo Selector */}
        <div style={{ marginTop: '1.75rem', borderTop: '1px solid #1e293b', paddingTop: '1.25rem' }}>
          <div className="font-semibold text-xs uppercase" style={{ color: '#94a3b8', marginBottom: '0.6rem' }}>
            Operational Personas (Quick Demo Switch)
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {availableUsers.slice(0, 4).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => handleQuickSelect(u.email)}
                style={{
                  padding: '0.45rem 0.75rem',
                  backgroundColor: email === u.email ? '#1e3a5f' : '#1e293b',
                  border: `1px solid ${email === u.email ? '#3b82f6' : '#334155'}`,
                  borderRadius: 'var(--radius-xs)',
                  color: '#e2e8f0',
                  textAlign: 'left',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <strong>{u.name}</strong> <span style={{ color: '#94a3b8' }}>({u.badge})</span>
                </div>
                <span style={{ color: '#60a5fa', fontWeight: 600 }}>
                  {ROLE_LABELS[u.role] || u.role}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '1.25rem', fontSize: '0.6875rem', color: '#64748b', textAlign: 'center' }}>
        SHA-256 Cryptographic Verification Daemon • NIC / CCTNS Compliant System Architecture
      </div>
    </div>
  );
}
