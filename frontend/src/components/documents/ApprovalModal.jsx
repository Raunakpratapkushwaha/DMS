import React, { useState } from 'react';
import Modal from '../common/Modal';
import Textarea from '../common/Textarea';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { documentService } from '../../services/documentService';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

export default function ApprovalModal({
  isOpen,
  onClose,
  document,
  versionId,
  onApproved,
}) {
  const { currentUser } = useAuth();
  const { success, error: showError } = useNotification();

  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!document) return null;

  const targetVer = document.versions?.find((v) => v.id === versionId) || document.versions?.[document.versions.length - 1];

  const handleApprove = async () => {
    setSubmitting(true);
    try {
      const updated = await documentService.approveDocument(
        document.id,
        targetVer?.id,
        notes.trim(),
        currentUser?.name || 'ACP Rajeshwar Sharma'
      );
      success(
        'Document Approved',
        `Version ${targetVer?.version_number} of '${document.title}' marked as APPROVED.`
      );
      onApproved(updated);
      onClose();
    } catch (err) {
      showError('Approval Failed', err.message || 'Error executing approval.');
    } finally {
      setSubmitting(false);
    }
  };

  const footer = (
    <>
      <Button variant="secondary" onClick={onClose} disabled={submitting}>
        Cancel
      </Button>
      <Button
        variant="success-solid"
        onClick={handleApprove}
        loading={submitting}
        icon={CheckCircle2}
      >
        Authorize & Approve Document
      </Button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Supervisory Document Approval" footer={footer} size="md">
      <div className="gov-alert gov-alert-info">
        <ShieldCheck size={16} />
        <div>
          You are authorizing <strong>Version {targetVer?.version_number}</strong> of <em>{document.title}</em> for inclusion in the official judicial case record.
        </div>
      </div>

      <div style={{ marginBottom: '1rem', fontSize: '0.8125rem' }}>
        <div><strong>Case:</strong> {document.case_number}</div>
        <div><strong>Cryptographic Hash:</strong> <span className="font-mono text-xs">{targetVer?.file_hash}</span></div>
      </div>

      <Textarea
        label="Supervisory Verification Notes (Optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="e.g. Scrutiny completed; attested signatures and police station stamp verified."
        rows={3}
        helperText="Recorded permanently in the document audit trail."
      />
    </Modal>
  );
}
