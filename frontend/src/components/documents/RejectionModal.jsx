import React, { useState } from 'react';
import Modal from '../common/Modal';
import Textarea from '../common/Textarea';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { documentService } from '../../services/documentService';
import { AlertOctagon, XCircle } from 'lucide-react';

export default function RejectionModal({
  isOpen,
  onClose,
  document,
  versionId,
  onRejected,
}) {
  const { currentUser } = useAuth();
  const { success, error: showError } = useNotification();

  const [reason, setReason] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (!document) return null;

  const targetVer = document.versions?.find((v) => v.id === versionId) || document.versions?.[document.versions.length - 1];

  const handleReject = async () => {
    if (!reason.trim()) {
      setError('A mandatory formal justification reason is required for rejecting evidence documents.');
      return;
    }

    setSubmitting(true);
    try {
      const updated = await documentService.rejectDocument(
        document.id,
        targetVer?.id,
        reason.trim(),
        currentUser?.name || 'ACP Rajeshwar Sharma'
      );
      success(
        'Document Rejected',
        `Version ${targetVer?.version_number} marked as REJECTED. Feedback returned to Investigating Officer.`
      );
      onRejected(updated);
      onClose();
    } catch (err) {
      showError('Rejection Action Failed', err.message || 'Error executing rejection.');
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
        variant="danger-solid"
        onClick={handleReject}
        loading={submitting}
        disabled={!reason.trim()}
        icon={XCircle}
      >
        Reject Document
      </Button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Reject Document Submission" footer={footer} size="md">
      <div className="gov-alert gov-alert-danger">
        <AlertOctagon size={16} />
        <div>
          Rejecting <strong>Version {targetVer?.version_number}</strong> will return this item to the Investigating Officer with a status of <strong>REJECTED</strong>. A new version must be uploaded to address deficiencies.
        </div>
      </div>

      <Textarea
        label="Mandatory Justification / Deficiencies Found"
        value={reason}
        onChange={(e) => {
          setReason(e.target.value);
          if (error) setError(null);
        }}
        placeholder="e.g. Missing official stamp from Kalina Forensic Lab on page 4; witness signature unreadable."
        rows={4}
        required
        error={error}
        helperText="This reason is permanently attached to this version's audit record."
      />
    </Modal>
  );
}
