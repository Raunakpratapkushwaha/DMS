import React, { useState, useEffect } from 'react';
import { auditService } from '../services/auditService';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/common/StatusBadge';
import { formatDateTime } from '../utils/formatters';
import { History, Search, RefreshCw, Filter } from 'lucide-react';
import { AUDIT_ACTIONS } from '../constants';

export default function AuditPage() {
  const { currentUser } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [resultFilter, setResultFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await auditService.getAuditLogs({ search, action: actionFilter !== 'ALL' ? actionFilter : undefined, result: resultFilter !== 'ALL' ? resultFilter : undefined });
      setLogs(data);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { loadLogs(); }, [search, actionFilter, resultFilter]);

  const paginated = logs.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const totalPages = Math.ceil(logs.length / pageSize);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Tamper-Evident Audit Timeline</h1>
          <p className="page-description">
            Immutable chronological ledger of all officer actions, document operations, and system events. SHA-256 verified chain of custody.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={loadLogs}>
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '16px', padding: '14px 18px' }}>
        <div className="flex items-center gap-3" style={{ flexWrap: 'wrap' }}>
          <div className="search-wrapper flex-1" style={{ minWidth: '200px' }}>
            <Search size={14} className="search-icon" />
            <input
              type="text"
              className="form-control"
              placeholder="Search officer, action, case number..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              style={{ paddingLeft: '32px' }}
            />
          </div>
          <select
            className="form-control"
            value={actionFilter}
            onChange={(e) => { setActionFilter(e.target.value); setCurrentPage(1); }}
            style={{ width: '180px' }}
          >
            <option value="ALL">All Actions</option>
            {Object.values(AUDIT_ACTIONS).map((a) => (
              <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>
            ))}
          </select>
          <select
            className="form-control"
            value={resultFilter}
            onChange={(e) => { setResultFilter(e.target.value); setCurrentPage(1); }}
            style={{ width: '140px' }}
          >
            <option value="ALL">All Results</option>
            <option value="SUCCESS">Success</option>
            <option value="DENIED">Denied</option>
            <option value="WARNING">Warning</option>
          </select>
          <span className="text-xs text-muted">{logs.length} entries</span>
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Action</th>
                <th>Officer</th>
                <th>Reference</th>
                <th>Result</th>
                <th>SHA-256 Hash</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                    Loading audit log...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                    No audit entries found
                  </td>
                </tr>
              ) : (
                paginated.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                        {formatDateTime(log.timestamp)}
                      </span>
                    </td>
                    <td>
                      <span className="font-semibold text-xs uppercase tracking-wide" style={{ color: 'var(--text-primary)' }}>
                        {log.action?.replace(/_/g, ' ')}
                      </span>
                      {log.document_title && (
                        <div className="text-xs text-muted truncate" style={{ maxWidth: '200px', marginTop: '2px' }}>
                          {log.document_title}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{log.user_name}</div>
                      <div className="text-xs text-muted">{log.user_role?.replace(/_/g, ' ')}</div>
                    </td>
                    <td>
                      {log.case_number && (
                        <span className="font-mono text-xs" style={{ color: 'var(--primary-light)' }}>{log.case_number}</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={log.result} />
                    </td>
                    <td>
                      {log.current_hash && log.current_hash !== 'N/A' ? (
                        <span className="hash-display">
                          {log.current_hash.slice(0, 12)}...
                        </span>
                      ) : (
                        <span className="text-muted text-xs">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button className="pagination-btn" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>«</button>
            <button className="pagination-btn" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>‹</button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = Math.max(1, Math.min(currentPage - 2, totalPages - 4)) + i;
              return (
                <button key={page} className={`pagination-btn ${page === currentPage ? 'active' : ''}`} onClick={() => setCurrentPage(page)}>
                  {page}
                </button>
              );
            })}
            <button className="pagination-btn" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages}>›</button>
            <button className="pagination-btn" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}>»</button>
            <span className="text-xs text-muted" style={{ marginLeft: '8px' }}>Page {currentPage} of {totalPages}</span>
          </div>
        )}
      </div>
    </div>
  );
}
