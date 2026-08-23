import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import { DOCUMENT_TYPES, DOCUMENT_TYPE_LABELS } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { documentService } from '../../services/documentService';
import { getStoredCases } from '../../services/caseService';
import { isValidPdfFile } from '../../utils/validators';
import { formatBytes } from '../../utils/formatters';
import { UploadCloud, FileText, CheckCircle2, Shield } from 'lucide-react';

export default function DocumentUploadModal({
  isOpen,
  onClose,
  preselectedCaseId = null,
  onDocumentUploaded,
}) {
  const { currentUser } = useAuth();
  const { success, error: showError } = useNotification();

  const [cases, setCases] = useState([]);
  const [formData, setFormData] = useState({
    caseId: preselectedCaseId || '',
    title: '',
    documentType: DOCUMENT_TYPES.FIR,
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const allCases = getStoredCases().filter((c) => c.status !== 'CLOSED');
      setCases(allCases);
      if (preselectedCaseId) {
        setFormData((prev) => ({ ...prev, caseId: preselectedCaseId }));
      } else if (allCases.length > 0 && !formData.caseId) {
        setFormData((prev) => ({ ...prev, caseId: allCases[0].id }));
      }
      setSelectedFile(null);
      setErrors({});
    }
  }, [isOpen, preselectedCaseId]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!isValidPdfFile(file)) {
        setErrors((prev) => ({ ...prev, file: 'Only certified PDF documents (.pdf) are permitted in the secure repository.' }));
        setSelectedFile(null);
        return;
      }
      setErrors((prev) => ({ ...prev, file: null }));
      setSelectedFile(file);
      if (!formData.title) {
        // Auto-populate title from clean filename
        const cleanName = file.name.replace(/\.pdf$/i, '').replace(/[_-]/g, ' ');
        setFormData((prev) => ({ ...prev, title: cleanName }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.caseId) newErrors.caseId = 'Associated case record is required.';
    if (!formData.title.trim()) newErrors.title = 'Document title / caption is required.';
    if (!selectedFile) newErrors.file = 'Please select a valid PDF file to upload.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setUploading(true);
    try {
      const doc = await documentService.uploadDocument({
        caseId: formData.caseId,
        title: formData.title,
        documentType: formData.documentType,
        file: selectedFile,
        userId: currentUser?.id || 'usr-001',
        userName: currentUser?.name || 'Inspector Vikram Singh',
        userBadge: currentUser?.badge || 'DL-POL-4482',
      });

      success(
        'Upload Initiated',
        `Document '${doc.title}' registered. Processing pipeline (OCR & AI metadata extraction) started.`
      );
      onDocumentUploaded(doc);
      onClose();
    } catch (err) {
      showError('Upload Failed', err.message || 'Error occurred while uploading document.');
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
        disabled={!selectedFile}
        icon={UploadCloud}
      >
        Upload & Process Document
      </Button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Secure Document Ingestion (PDF)" footer={footer} size="large">
      <form onSubmit={handleSubmit}>
        <div className="gov-alert gov-alert-info">
          <Shield size={16} />
          <div>
            Uploaded documents are hashed with SHA-256 upon ingestion and queued for automated OCR text extraction and structured metadata parsing.
          </div>
        </div>

        {!preselectedCaseId && (
          <Select
            label="Associate With Case Record"
            name="caseId"
            value={formData.caseId}
            onChange={(e) => setFormData((prev) => ({ ...prev, caseId: e.target.value }))}
            options={cases.map((c) => ({
              value: c.id,
              label: `${c.case_number} - ${c.title}`,
            }))}
            required
            error={errors.caseId}
            helperText="Document will be permanently linked to this case file."
          />
        )}

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Official Document Type"
            name="documentType"
            value={formData.documentType}
            onChange={(e) => setFormData((prev) => ({ ...prev, documentType: e.target.value }))}
            options={Object.entries(DOCUMENT_TYPE_LABELS).map(([k, v]) => ({
              value: k,
              label: v,
            }))}
            required
          />

          <Input
            label="Document Title / Descriptor"
            name="title"
            value={formData.title}
            onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="e.g. First Information Report (FIR No. 0842/2026)"
            required
            error={errors.title}
          />
        </div>

        {/* File Dropzone */}
        <div className="form-group">
          <label className="form-label">
            Certified PDF File <span className="required-star">*</span>
          </label>
          
          <div
            style={{
              border: '2px dashed var(--border-medium)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.5rem',
              textAlign: 'center',
              backgroundColor: 'var(--bg-subtle)',
              cursor: 'pointer',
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
              aria-label="Upload PDF document file"
            />
            
            <UploadCloud size={32} style={{ color: 'var(--primary)', margin: '0 auto 0.5rem' }} />
            
            {selectedFile ? (
              <div>
                <div className="flex items-center justify-center gap-2 font-semibold text-sm" style={{ color: 'var(--status-success-text)' }}>
                  <FileText size={16} />
                  <span>{selectedFile.name}</span>
                </div>
                <div className="text-xs text-muted" style={{ marginTop: '4px' }}>
                  Size: {formatBytes(selectedFile.size)} • Format: PDF Validated
                </div>
              </div>
            ) : (
              <div>
                <div className="font-semibold text-sm">Click or Drag & Drop certified PDF here</div>
                <div className="text-xs text-muted" style={{ marginTop: '4px' }}>
                  Supported format: PDF only (Up to 50MB per evidence packet)
                </div>
              </div>
            )}
          </div>

          {errors.file && <span className="form-error">{errors.file}</span>}
        </div>
      </form>
    </Modal>
  );
}
