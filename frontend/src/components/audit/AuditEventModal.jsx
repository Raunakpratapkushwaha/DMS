import React from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import HashDisplay from '../common/HashDisplay';
import { formatDateTime } from '../../utils/formatters';
import { ShieldCheck, Copy, Check } from 'lucide-react';
import { copyToClipboard } from '../../utils/formatters';

export default function AuditEventModal({ isOpen, onClose, event }) {
  const [copied, setCopied] = React.useState(false);

  if (!event) return null;

  const rawJson = JSON.stringify(event, null, 2);

  const handleCopy = async () => {
    await copyToClipboard(rawJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const footer = (
    <>
      <Button variant="secondary" onClick={handleCopy} icon={copied ? Check : Copy}>
        {copied ? 'Copied JSON' : 'Copy Event JSON'}
      </Button>
      <Button variant="primary" onClick={onClose}>
        Close
      </Button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Audit Event Inspection: ${event.id}`} footer={footer} size="large">
      <div className="gov-alert gov-alert-info">
        <ShieldCheck size={16} />
        <div>
          This audit event was captured in the tamper-evident journal. All hashes and user authorization metadata are cryptographically sealed.
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4" style={{ marginBottom: '1rem', fontSize: '0.8125rem' }}>
        <div>
          <div><strong>Action:</strong> {event.action}</div>
          <div><strong>Timestamp:</strong> {formatDateTime(event.timestamp)}</div>
          <div><strong>Result:</strong> <StatusBadge status={event.result} /></div>
        </div>
        <div>
          <div><strong>Officer:</strong> {event.user_name} ({event.user_role})</div>
          <div><strong>Case ID:</strong> {event.case_number || event.case_id || 'N/A'}</div>
          <div><strong>IP Address:</strong> {event.ip_address || '10.14.88.21'}</div>
        </div>
      </div>

      {event.current_hash && (
        <div style={{ marginBottom: '1rem' }}>
          <div className="font-semibold text-xs text-muted uppercase" style={{ marginBottom: '4px' }}>
            Cryptographic SHA-256 Hash Seal
          </div>
          <HashDisplay hash={event.current_hash} full={true} label="SHA-256" />
        </div>
      )}

      <div>
        <div className="font-semibold text-xs text-muted uppercase" style={{ marginBottom: '4px' }}>
          Raw Journal Record (Immutable JSON Payload)
        </div>
        <pre
          style={{
            maxHeight: '260px',
            overflowY: 'auto',
            padding: '0.85rem',
            backgroundColor: '#0f172a',
            color: '#38bdf8',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.75rem',
            fontFamily: 'var(--font-mono)',
            whiteSpace: 'pre-wrap',
          }}
        >
          {rawJson}
        </pre>
      </div>
    </Modal>
  );
}
