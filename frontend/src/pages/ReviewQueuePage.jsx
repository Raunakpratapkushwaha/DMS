import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { documentService } from '../services/documentService';
import StatusBadge from '../components/common/StatusBadge';
import ApprovalModal from '../components/documents/ApprovalModal';
import RejectionModal from '../components/documents/RejectionModal';
import { formatDate } from '../utils/formatters';
import {
  CheckSquare,
  FileText,
  Clock,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export default function ReviewQueuePage() {
  const { currentUser } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState(null);
  
  // Modals state
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const allDocs = await documentService.getDocuments();
      const pending = allDocs.filter(
        (d) => d.approval_status === 'SUBMITTED' || d.approval_status === 'UNDER_REVIEW'
      );
      setDocuments(pending);
      
      // Auto-select first if none selected or previous selected is not in the list anymore
      if (pending.length > 0) {
        setSelectedDoc((prev) => {
          if (!prev) return pending[0];
          const found = pending.find((d) => d.id === prev.id);
          return found || pending[0];
        });
      } else {
        setSelectedDoc(null);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleActionComplete = () => {
    loadDocuments();
  };

  const activeVersion = selectedDoc?.versions?.find(
    (v) => v.id === selectedDoc.current_version_id
  ) || selectedDoc?.versions?.[selectedDoc.versions.length - 1];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Evidence Review & Attestation Queue</h1>
          <p className="page-description">
            Audit, scrutinize, and cryptographically seal pending case documents, FIR records, witness depositions, and forensic reports.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="empty-state" style={{ marginTop: '48px' }}>
          <div className="btn-loading" style={{ width: '32px', height: '32px' }} />
          <div className="empty-state-title" style={{ marginTop: '12px' }}>Loading Review Queue...</div>
        </div>
      ) : documents.length === 0 ? (
        <div className="empty-state" style={{ marginTop: '48px' }}>
          <div style={{ opacity: 0.15 }}>
            <CheckSquare size={64} />
          </div>
          <div className="empty-state-title">Queue is Empty</div>
          <div className="empty-state-desc">
            All submitted evidence documents have been reviewed and cryptographically sealed. Excellent work!
          </div>
        </div>
      ) : (
        <div className="two-col" style={{ gridTemplateColumns: 'minmax(320px, 42%) 1fr', gap: '20px', alignItems: 'start' }}>
          {/* Left Column: Pending List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
              PENDING REVIEW ({documents.length})
            </div>
            
            {documents.map((doc) => {
              const isSelected = selectedDoc?.id === doc.id;
              const docVersion = doc.versions?.find((v) => v.id === doc.current_version_id) || doc.versions?.[doc.versions.length - 1];
              return (
                <div
                  key={doc.id}
                  className={`review-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedDoc(doc)}
                  style={{
                    cursor: 'pointer',
                    border: '1px solid',
                    borderColor: isSelected ? 'var(--primary)' : 'var(--border)',
                    boxShadow: isSelected ? 'var(--shadow-glow)' : 'none',
                    background: isSelected ? 'var(--bg-active)' : 'var(--bg-card)',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                  }}
                >
                  <div 
                    className="review-card-header" 
                    style={{ 
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderBottom: '1px solid var(--border)',
                      background: isSelected ? 'rgba(59,130,246,0.15)' : 'var(--bg-elevated)' 
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', fontFamily: 'monospace', color: 'var(--primary-light)', fontWeight: 600 }}>
                        {doc.case_number}
                      </span>
                      <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                        {doc.title}
                      </span>
                    </div>
                    <StatusBadge status={doc.approval_status} />
                  </div>
                  
                  <div style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                      <span>Type: {doc.document_type?.replace(/_/g, ' ')}</span>
                      <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>v{docVersion?.version_number || doc.current_version_number}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10.5px', color: 'var(--text-muted)', marginTop: '6px' }}>
                      <span>By: {docVersion?.created_by_name || doc.uploaded_by_name}</span>
                      <span>{formatDate(doc.updated_at || doc.created_at)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Detailed View */}
          {selectedDoc && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                  <span className="card-title" style={{ fontSize: '14px', fontWeight: 700 }}>Attestation & Scrutiny Panel</span>
                  <Link
                    to={`/cases/${selectedDoc.case_id}`}
                    className="btn btn-ghost btn-sm"
                    style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 8px' }}
                  >
                    <ExternalLink size={12} />
                    View Case File
                  </Link>
                </div>

                <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px' }}>
                  {/* Summary Box */}
                  <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-md)', padding: '16px 20px' }}>
                    <h3 style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '12px', color: 'var(--text-primary)' }}>
                      {selectedDoc.title}
                    </h3>
                    <div className="two-col" style={{ gap: '10px' }}>
                      <div className="info-row">
                        <div className="info-label" style={{ flex: '0 0 120px' }}>Document Type</div>
                        <div className="info-value">{selectedDoc.document_type?.replace(/_/g, ' ')}</div>
                      </div>
                      <div className="info-row">
                        <div className="info-label" style={{ flex: '0 0 120px' }}>Version Status</div>
                        <div className="info-value">v{activeVersion?.version_number} (Sealed Checksum Pending)</div>
                      </div>
                      <div className="info-row">
                        <div className="info-label" style={{ flex: '0 0 120px' }}>Official Case ID</div>
                        <div className="info-value">{selectedDoc.case_number} - {selectedDoc.case_title}</div>
                      </div>
                      <div className="info-row">
                        <div className="info-label" style={{ flex: '0 0 120px' }}>Deposited By</div>
                        <div className="info-value">{activeVersion?.created_by_name || selectedDoc.uploaded_by_name}</div>
                      </div>
                    </div>

                    <div className="info-row" style={{ borderBottom: 'none', paddingBottom: 0, marginTop: '8px' }}>
                      <div className="info-label" style={{ flex: '0 0 120px' }}>SHA-256 Checksum</div>
                      <div className="info-value" style={{ fontFamily: 'monospace', fontSize: '11px', wordBreak: 'break-all', color: 'var(--warning)' }}>
                        {activeVersion?.file_hash}
                      </div>
                    </div>
                  </div>

                  {/* AI & OCR Analysis Panel */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <Sparkles size={14} style={{ color: 'var(--info)' }} />
                      <span className="section-title" style={{ fontSize: '12.5px', fontWeight: 700 }}>Automated AI Metadata Extraction (Ollama LLM)</span>
                    </div>

                    {activeVersion?.structured_data ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '14px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                          <div>
                            <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Incident Date</span>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{activeVersion.structured_data.incident_date || 'N/A'}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Police Station</span>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{activeVersion.structured_data.police_station || 'N/A'}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Complainant</span>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{activeVersion.structured_data.complainant || 'N/A'}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Accused / Suspects</span>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{activeVersion.structured_data.accused || 'N/A'}</span>
                          </div>
                        </div>

                        <div style={{ marginTop: '6px', borderTop: '1px solid var(--border)', paddingTop: '8px' }}>
                          <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Statutory Sections Invoked</span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                            {activeVersion.structured_data.ipc_sections?.map((sec) => (
                              <span key={sec} className="ipc-tag">{sec}</span>
                            )) || <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>None extracted</span>}
                          </div>
                        </div>

                        <div style={{ marginTop: '6px', borderTop: '1px solid var(--border)', paddingTop: '8px' }}>
                          <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>AI Brief Content Summary</span>
                          <p style={{ fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: '1.5', marginTop: '2px' }}>
                            {activeVersion.structured_data.summary}
                          </p>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', paddingTop: '6px', borderTop: '1px solid var(--border)', fontSize: '11px' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Confidence Rating</span>
                          <span style={{ fontWeight: 700, color: 'var(--success)' }}>
                            {activeVersion.structured_data.confidence_score || '95%'}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="gov-alert gov-alert-warning" style={{ fontSize: '12px' }}>
                        <Clock size={14} />
                        Document OCR/AI extraction is currently running or failed. Check the Processing Failures logs.
                      </div>
                    )}
                  </div>

                  {/* Raw OCR Text block */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <FileText size={14} style={{ color: 'var(--primary-light)' }} />
                      <span className="section-title" style={{ fontSize: '12.5px', fontWeight: 700 }}>Extracted OCR Transcript</span>
                    </div>
                    {activeVersion?.raw_ocr_text ? (
                      <pre className="ocr-text-block" style={{ maxHeight: '140px', overflowY: 'auto' }}>
                        {activeVersion.raw_ocr_text}
                      </pre>
                    ) : (
                      <div style={{ padding: '14px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center' }}>
                        No OCR transcript available yet.
                      </div>
                    )}
                  </div>

                  {/* Scrutiny Attestation Action Panel */}
                  <div style={{ marginTop: '8px', paddingTop: '16px', borderTop: '1px solid var(--border)', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setIsRejectOpen(true)}
                      style={{ border: '1px solid var(--danger-border)', color: 'var(--danger)' }}
                    >
                      Reject Submission
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setIsApproveOpen(true)}
                      style={{ background: 'var(--success)', borderColor: 'var(--success-border)', color: '#fff' }}
                    >
                      Attest & Seal Document
                    </button>
                  </div>
                </div>
              </div>

              {/* Modals */}
              <ApprovalModal
                isOpen={isApproveOpen}
                onClose={() => setIsApproveOpen(false)}
                document={selectedDoc}
                versionId={activeVersion?.id}
                onApproved={handleActionComplete}
              />
              <RejectionModal
                isOpen={isRejectOpen}
                onClose={() => setIsRejectOpen(false)}
                document={selectedDoc}
                versionId={activeVersion?.id}
                onRejected={handleActionComplete}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
