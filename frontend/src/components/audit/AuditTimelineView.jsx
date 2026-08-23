import React, { useState } from 'react';
import StatusBadge from '../common/StatusBadge';
import HashDisplay from '../common/HashDisplay';
import Button from '../common/Button';
import { formatDateTime } from '../../utils/formatters';
import {
  FileUp,
  FileText,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Send,
  Eye,
  Download,
  GitBranch,
  RefreshCw,
  Info,
  Code,
} from 'lucide-react';

export default function AuditTimelineView({ logs = [], onInspectEvent }) {
  if (!logs || logs.length === 0) {
    return (
      <div className="text-muted text-sm" style={{ padding: '2rem', textAlign: 'center' }}>
        No audit log events found.
      </div>
    );
  }

  const getActionIcon = (action, result) => {
    if (result === 'DENIED' || result === 'FAILED' || action === 'REJECT') {
      return <XCircle size={12} color="#dc2626" />;
    }
    if (action === 'INTEGRITY_CHECK') {
      return <ShieldAlert size={12} color={result === 'WARNING' ? '#dc2626' : '#16a34a'} />;
    }
    if (action === 'APPROVE') {
      return <CheckCircle2 size={12} color="#16a34a" />;
    }
    if (action === 'UPLOAD') {
      return <FileUp size={12} color="var(--primary)" />;
    }
    if (action === 'VERSION_CREATE') {
      return <GitBranch size={12} color="#0284c7" />;
    }
    if (action === 'SUBMIT_REVIEW') {
      return <Send size={12} color="#d97706" />;
    }
    if (action === 'DOWNLOAD') {
      return <Download size={12} color="#475569" />;
    }
    if (action === 'VIEW') {
      return <Eye size={12} color="#64748b" />;
    }
    if (action === 'RETRY') {
      return <RefreshCw size={12} color="#d97706" />;
    }
    return <FileText size={12} color="var(--primary)" />;
  };

  const getMarkerClass = (result, action) => {
    if (result === 'DENIED' || result === 'FAILED' || action === 'REJECT') return 'danger';
    if (result === 'WARNING') return 'warning';
    if (result === 'SUCCESS' && (action === 'APPROVE' || action === 'INTEGRITY_CHECK')) return 'success';
    return '';
  };

  return (
    <div className="timeline-list">
      {logs.map((log) => {
        const markerClass = getMarkerClass(log.result, log.action);

        return (
          <div key={log.id} className="timeline-node">
            <div className={`timeline-marker ${markerClass}`}>
              {getActionIcon(log.action, log.result)}
            </div>

            <div className="timeline-content-box">
              <div className="timeline-meta-row">
                <div className="flex items-center gap-2">
                  <span className="timeline-actor">{log.user_name}</span>
                  <span className="text-xs text-muted">({log.user_role})</span>
                  <span className="badge badge-neutral" style={{ fontSize: '0.625rem' }}>
                    IP: {log.ip_address || '10.14.88.21'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={log.result} />
                  <span className="text-xs text-muted">{formatDateTime(log.timestamp)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between" style={{ marginTop: '0.25rem' }}>
                <div className="timeline-action-title">
                  {log.action.replace(/_/g, ' ')}
                  {log.document_title && ` — ${log.document_title}`}
                  {log.case_number && ` (${log.case_number})`}
                </div>

                {onInspectEvent && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onInspectEvent(log)}
                    icon={Code}
                    title="View raw cryptographic event payload"
                  >
                    Inspect
                  </Button>
                )}
              </div>

              {/* Hash State Diff or Details */}
              <div style={{ marginTop: '0.4rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {log.details && (
                  <div style={{ marginBottom: '0.35rem' }}>
                    {Object.entries(log.details).map(([k, v]) => (
                      <span key={k} style={{ marginRight: '0.75rem' }}>
                        <strong>{k.replace(/_/g, ' ')}:</strong> {typeof v === 'object' ? JSON.stringify(v) : String(v)}
                      </span>
                    ))}
                  </div>
                )}

                {log.current_hash && (
                  <div className="flex items-center gap-2" style={{ marginTop: '0.25rem' }}>
                    {log.previous_hash && (
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-muted">Prev Hash:</span>
                        <HashDisplay hash={log.previous_hash} label="PREV" />
                        <span style={{ margin: '0 4px' }}>→</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-muted">Hash Seal:</span>
                      <HashDisplay hash={log.current_hash} label="SHA-256" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
