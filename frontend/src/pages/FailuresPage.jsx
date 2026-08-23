import React, { useState, useEffect } from 'react';
import { adminService, getStoredFailures } from '../services/adminService';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import StatusBadge from '../components/common/StatusBadge';
import { formatDateTime } from '../utils/formatters';
import { AlertOctagon, RefreshCw, RotateCcw } from 'lucide-react';

export default function FailuresPage() {
  const { currentUser } = useAuth();
  const { success, error: showError } = useNotification();
  const [failures, setFailures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminService.getFailures();
      setFailures(data);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleRetry = async (failure) => {
    setRetrying(failure.id);
    try {
      await adminService.retryProcessing(failure.id, currentUser?.name);
      success('Retry Successful', `Document "${failure.document_title}" reprocessed successfully.`);
      await load();
    } catch (err) {
      showError('Retry Failed', err.message);
    } finally {
      setRetrying(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Processing Failure Queue</h1>
          <p className="page-description">
            Documents that failed the OCR + AI extraction pipeline. Review failures and initiate retry procedures.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {failures.length > 0 && (
        <div className="gov-alert gov-alert-warning" style={{ marginBottom: '16px' }}>
          <AlertOctagon size={18} />
          <div>
            <strong>{failures.length} document(s)</strong> in the processing failure queue. Review each failure and initiate retry (max 3 attempts).
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <span className="card-title">Failure Queue</span>
          <span className="text-xs text-muted">{failures.length} pending</span>
        </div>

        {loading ? (
          <div className="empty-state"><div style={{ color: 'var(--text-muted)' }}>Loading failures...</div></div>
        ) : failures.length === 0 ? (
          <div className="empty-state">
            <AlertOctagon size={36} style={{ opacity: 0.15 }} />
            <div className="empty-state-title">No Processing Failures</div>
            <div className="empty-state-desc">All documents have been processed successfully through the OCR + AI extraction pipeline.</div>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Case No.</th>
                  <th>Failure Stage</th>
                  <th>Error</th>
                  <th>Retries</th>
                  <th>Last Attempt</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {failures.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <div className="font-semibold text-xs" style={{ color: 'var(--text-primary)', maxWidth: '160px' }}>{f.document_title}</div>
                    </td>
                    <td>
                      <span className="font-mono text-xs" style={{ color: 'var(--primary-light)' }}>{f.case_number}</span>
                    </td>
                    <td>
                      <span className="text-xs" style={{ color: 'var(--warning)' }}>{f.failure_stage}</span>
                    </td>
                    <td>
                      <span className="text-xs text-muted" style={{ maxWidth: '200px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {f.error_message}
                      </span>
                    </td>
                    <td>
                      <span className={`text-xs font-semibold ${f.retry_count >= f.max_retries ? 'text-danger' : ''}`} style={{ color: f.retry_count >= f.max_retries ? 'var(--danger)' : 'var(--text-secondary)' }}>
                        {f.retry_count}/{f.max_retries}
                      </span>
                    </td>
                    <td className="text-xs text-muted font-mono">{f.last_attempt ? formatDateTime(f.last_attempt) : '—'}</td>
                    <td><StatusBadge status={f.status} /></td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleRetry(f)}
                        disabled={retrying === f.id || f.retry_count >= f.max_retries}
                      >
                        {retrying === f.id ? <><span className="btn-loading" />Retrying</> : <><RotateCcw size={12} /> Retry</>}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
