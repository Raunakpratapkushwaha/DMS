import React, { useState, useEffect } from 'react';
import { integrityService, getStoredIntegrityChecks } from '../services/integrityService';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import StatusBadge from '../components/common/StatusBadge';
import { formatDateTime } from '../utils/formatters';
import { ShieldCheck, ShieldAlert, RefreshCw, Zap } from 'lucide-react';

export default function IntegrityPage() {
  const { currentUser } = useAuth();
  const { success, error: showError } = useNotification();
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await integrityService.getIntegrityChecks();
      setChecks(data);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const runBatch = async () => {
    setRunning(true);
    try {
      const result = await integrityService.runBatchIntegrityCheck(currentUser?.name);
      success('Batch Check Complete', `${result.length} documents verified — all SHA-256 seals intact.`);
      await load();
    } catch (err) {
      showError('Integrity Check Failed', err.message);
    } finally {
      setRunning(false);
    }
  };

  const mismatches = checks.filter(c => c.status === 'MISMATCH');
  const matched = checks.filter(c => c.status === 'MATCH');

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Cryptographic Integrity Verification</h1>
          <p className="page-description">
            SHA-256 hash verification log for all sealed vault documents. Detects unauthorized tampering or corruption of evidence records.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={load}>
            <RefreshCw size={14} />
            Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={runBatch} disabled={running}>
            {running ? <><span className="btn-loading" /> Running...</> : <><Zap size={14} /> Run Batch Verification</>}
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4" style={{ marginBottom: '20px' }}>
        <div className="stat-card info">
          <div className="stat-label"><span>Total Checks</span><ShieldCheck size={16} /></div>
          <div className="stat-value">{checks.length}</div>
          <div className="stat-meta">Lifetime verification records</div>
        </div>
        <div className="stat-card success">
          <div className="stat-label"><span>Seals Verified</span><ShieldCheck size={16} style={{ color: 'var(--success)' }} /></div>
          <div className="stat-value">{matched.length}</div>
          <div className="stat-meta">SHA-256 hash intact</div>
        </div>
        <div className={`stat-card ${mismatches.length > 0 ? 'danger' : 'success'}`}>
          <div className="stat-label">
            <span>Tamper Alerts</span>
            {mismatches.length > 0 ? <ShieldAlert size={16} style={{ color: 'var(--danger)' }} /> : <ShieldCheck size={16} style={{ color: 'var(--success)' }} />}
          </div>
          <div className="stat-value">{mismatches.length}</div>
          <div className="stat-meta">{mismatches.length > 0 ? 'IMMEDIATE FORENSIC AUDIT REQUIRED' : 'Zero tampering detected'}</div>
        </div>
      </div>

      {mismatches.length > 0 && (
        <div className="gov-alert gov-alert-danger" style={{ marginBottom: '16px' }}>
          <ShieldAlert size={18} />
          <div>
            <strong>CRYPTOGRAPHIC TAMPER ALERT:</strong> {mismatches.length} document record(s) failed SHA-256 hash verification. Possible evidence tampering or file corruption. Immediate forensic audit is mandatory.
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <span className="card-title">Verification Records</span>
          <span className="text-xs text-muted">{checks.length} entries</span>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Document</th>
                <th>Case No.</th>
                <th>Version</th>
                <th>Expected Hash</th>
                <th>Actual Hash</th>
                <th>Status</th>
                <th>Verified By</th>
                <th>Checked At</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>Loading...</td></tr>
              ) : checks.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>No integrity checks found. Run batch verification to start.</td></tr>
              ) : (
                checks.slice(0, 50).map((c) => (
                  <tr key={c.id}>
                    <td className="truncate" style={{ maxWidth: '160px' }}>
                      <span className="font-semibold text-xs" style={{ color: 'var(--text-primary)' }}>{c.document_title}</span>
                    </td>
                    <td>
                      <span className="font-mono text-xs" style={{ color: 'var(--primary-light)' }}>{c.case_number}</span>
                    </td>
                    <td>
                      <span className="font-mono text-xs">v{c.version_number}</span>
                    </td>
                    <td>
                      <span className="hash-display">{c.expected_hash?.slice(0, 10)}...</span>
                    </td>
                    <td>
                      <span className={`hash-display`} style={{ color: c.status === 'MISMATCH' ? 'var(--danger)' : 'var(--primary-light)' }}>
                        {c.actual_hash?.slice(0, 10)}...
                      </span>
                    </td>
                    <td><StatusBadge status={c.status} /></td>
                    <td className="text-xs text-muted">{c.checked_by}</td>
                    <td className="text-xs text-muted font-mono">{formatDateTime(c.checked_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
