import React, { useState } from 'react';
import Modal from '../common/Modal';
import Textarea from '../common/Textarea';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { documentService } from '../../services/documentService';
import { isValidPdfFile } from '../../utils/validators';
import { formatBytes } from '../../utils/formatters';
import { GitBranch, UploadCloud, FileText, AlertTriangle } from 'lucide-react';

export default function NewVersionModal({
  isOpen,
  onClose,
  document,
  onVersionCreated,
}) {
  const { currentUser } = useAuth();
  const { success, error: showError } = useNotification();

  const [changeSummary, setChangeSummary] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);

  if (!document) return null;

  const currentVerNum = parseFloat(document.current_version_number || '1.0');
  const nextVerNum = (currentVerNum + 1.0).toFixed(1);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!isValidPdfFile(file)) {
        setErrors((prev) => ({ ...prev, file: 'Only PDF files (.pdf) are accepted.' }));
        setSelectedFile(null);
        return;
      }
      setErrors((prev) => ({ ...prev, file: null }));
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!changeSummary.trim()) {
      newErrors.changeSummary = 'A mandatory explanation/reason for this revision is required for audit compliance.';
    }
    if (!selectedFile) {
      newErrors.file = 'Please attach the revised PDF document.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setUploading(true);
    try {
      const updatedDoc = await documentService.uploadNewVersion({
        documentId: document.id,
        changeSummary: changeSummary.trim(),
        file: selectedFile,
        userId: currentUser?.id || 'usr-001',
        userName: currentUser?.name || 'Inspector Vikram Singh',
      });

      success(
        'Version Registered',
        `Version ${nextVerNum} created successfully. Historical version ${document.current_version_number} remains immutably preserved.`
      );
      onVersionCreated(updatedDoc);
      onClose();
    } catch (err) {
      showError('Version Creation Failed', err.message || 'Unable to create new version.');
    } finally {
      setUploading(false);
    }
  };

  const footer = (
    <>
      <Button variant="secondary" onClick={onClose} disabled={uploading}>
        Cancel
      </Button>
      <Button
        variant="primary"
        onClick={handleSubmit}
        loading={uploading}
        disabled={!selectedFile || !changeSummary.trim()}
        icon={GitBranch}
      >
        Commit Version {nextVerNum}
      </Button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Upload New Version: ${document.title}`} footer={footer} size="large">
      <form onSubmit={handleSubmit}>
        <div className="gov-alert gov-alert-warning">
          <AlertTriangle size={16} />
          <div>
            <strong>Immutable Evidence Policy:</strong> Uploading changes creates a new version (Version {nextVerNum}). The previous Version {document.current_version_number} will never be overwritten or deleted from the audit ledger.
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            Target Revision Number
          </label>
          <input
            type="text"
            className="form-control"
            value={`Version ${nextVerNum} (Successor to v${document.current_version_number})`}
            disabled
          />
        </div>

        <Textarea
          label="Mandatory Reason for Revision / Summary of Changes"
          name="changeSummary"
          value={changeSummary}
          onChange={(e) => {
            setChangeSummary(e.target.value);
            if (errors.changeSummary) setErrors((prev) => ({ ...prev, changeSummary: null }));
          }}
          placeholder="e.g. Corrected typo in Section 467 header; incorporated attested witness signature and official station seal on page 3."
          rows={3}
          required
          error={errors.changeSummary}
          helperText="This explanation is logged into the permanent judicial audit timeline."
        />

        <div className="form-group">
          <label className="form-label">
            Revised PDF File <span className="required-star">*</span>
          </label>
          
          <div
            style={{
              border: '2px dashed var(--border-medium)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.25rem',
              textAlign: 'center',
              backgroundColor: 'var(--bg-subtle)',
              position: 'relative',
            }}
          >
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                opacity: 0,
                cursor: 'pointer',
              }}
              aria-label="Select revised PDF file"
            />
            
            <UploadCloud size={28} style={{ color: 'var(--primary)', margin: '0 auto 0.4rem' }} />
            
            {selectedFile ? (
              <div>
                <div className="flex items-center justify-center gap-2 font-semibold text-sm" style={{ color: 'var(--status-success-text)' }}>
                  <FileText size={15} />
                  <span>{selectedFile.name}</span>
                </div>
                <div className="text-xs text-muted" style={{ marginTop: '2px' }}>
                  {formatBytes(selectedFile.size)}
                </div>
              </div>
            ) : (
              <div>
                <div className="font-semibold text-sm">Select or drop revised PDF file</div>
                <div className="text-xs text-muted">A new SHA-256 hash will be computed upon commit.</div>
              </div>
            )}
          </div>
          {errors.file && <span className="form-error">{errors.file}</span>}
        </div>
      </form>
    </Modal>
  );
}
