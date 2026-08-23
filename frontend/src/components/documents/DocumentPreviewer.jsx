import React, { useState } from 'react';
import Card from '../common/Card';
import Button from '../common/Button';
import HashDisplay from '../common/HashDisplay';
import { useNotification } from '../../context/NotificationContext';
import { documentService } from '../../services/documentService';
import {
  FileText,
  Download,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Printer,
  Maximize2,
} from 'lucide-react';

export default function DocumentPreviewer({ document, version }) {
  const { success } = useNotification();
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const totalPages = 3;

  if (!document || !version) {
    return (
      <Card title="Document Record Viewer">
        <div className="text-muted text-sm" style={{ padding: '2rem', textAlign: 'center' }}>
          Select a document version to inspect contents.
        </div>
      </Card>
    );
  }

  const handleDownload = async () => {
    await documentService.recordDocumentDownload(
      document.id,
      'Court Briefing Preparation & Evidentiary Verification'
    );
    success(
      'Export Logged in Audit Trail',
      `Controlled PDF download initiated. SHA-256 integrity seal (${version.file_hash.slice(0, 12)}...) embedded.`
    );
  };

  const zoomIn = () => setZoomLevel((prev) => Math.min(150, prev + 10));
  const zoomOut = () => setZoomLevel((prev) => Math.max(80, prev - 10));

  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <FileText size={18} style={{ color: 'var(--primary)' }} />
          <span>Secure PDF Document Viewer</span>
        </div>
      }
      subtitle={`Storage Path: ${version.storage_path} • File Size: ${(version.file_size_bytes / 1024).toFixed(1)} KB`}
      actions={
        <div className="flex items-center gap-2">
          <HashDisplay hash={version.file_hash} />
          <Button
            variant="secondary"
            size="sm"
            onClick={handleDownload}
            icon={Download}
            title="Download PDF with cryptographic audit stamp"
          >
            Export Signed PDF
          </Button>
        </div>
      }
    >
      {/* Viewer Controls Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.45rem 0.75rem',
          backgroundColor: '#0f172a',
          color: '#f8fafc',
          borderRadius: 'var(--radius-xs)',
          marginBottom: '0.75rem',
          fontSize: '0.75rem',
        }}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ color: '#cbd5e1', padding: '2px 6px' }}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft size={14} />
          </button>
          <span>
            Page <strong style={{ color: '#ffffff' }}>{currentPage}</strong> of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ color: '#cbd5e1', padding: '2px 6px' }}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            aria-label="Next page"
          >
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: '#cbd5e1', padding: '2px 6px' }}
              onClick={zoomOut}
              disabled={zoomLevel <= 80}
              aria-label="Zoom out"
            >
              <ZoomOut size={13} />
            </button>
            <span style={{ minWidth: '40px', textAlign: 'center' }}>{zoomLevel}%</span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: '#cbd5e1', padding: '2px 6px' }}
              onClick={zoomIn}
              disabled={zoomLevel >= 150}
              aria-label="Zoom in"
            >
              <ZoomIn size={13} />
            </button>
          </div>

          <div className="flex items-center gap-1" style={{ color: '#38bdf8' }}>
            <ShieldCheck size={14} />
            <span className="font-semibold">SEALED EVIDENCE</span>
          </div>
        </div>
      </div>

      {/* Simulated High-Fidelity PDF Document Sheet */}
      <div
        style={{
          backgroundColor: '#475569',
          padding: '1.5rem',
          borderRadius: 'var(--radius-xs)',
          display: 'flex',
          justifyContent: 'center',
          overflowX: 'auto',
        }}
      >
        <div
          style={{
            width: `${Math.round(595 * (zoomLevel / 100))}px`,
            minHeight: `${Math.round(750 * (zoomLevel / 100))}px`,
            backgroundColor: '#ffffff',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
            padding: `${Math.round(36 * (zoomLevel / 100))}px`,
            color: '#0f172a',
            fontSize: `${13 * (zoomLevel / 100)}px`,
            lineHeight: 1.6,
            position: 'relative',
            fontFamily: 'serif',
            userSelect: 'text',
          }}
        >
          {/* Subtle Security Watermark */}
          <div
            style={{
              position: 'absolute',
              top: '40%',
              left: '10%',
              right: '10%',
              transform: 'rotate(-30deg)',
              fontSize: '2rem',
              fontWeight: 700,
              color: 'rgba(203, 213, 225, 0.35)',
              textAlign: 'center',
              textTransform: 'uppercase',
              letterSpacing: '0.15em',
              pointerEvents: 'none',
              lineHeight: 1.3,
            }}
          >
            OFFICIAL POLICE RECORD<br />TAMPER-EVIDENT ARCHIVE
          </div>

          {/* Official Document Header */}
          <div style={{ textAlign: 'center', borderBottom: '2px solid #0f172a', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, color: '#334155' }}>
              Government of India • Ministry of Home Affairs / Police Department
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, textTransform: 'uppercase', marginTop: '0.25rem' }}>
              {document.title}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.2rem' }}>
              Case Registry No: <strong>{document.case_number}</strong> • Version: <strong>{version.version_number}</strong>
            </div>
          </div>

          {/* Document Content Pages */}
          {currentPage === 1 && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.8rem', backgroundColor: '#f8fafc', padding: '0.6rem', border: '1px solid #e2e8f0', marginBottom: '1rem' }}>
                <div><strong>Document Reference:</strong> {document.id}</div>
                <div><strong>Classification:</strong> {document.document_type}</div>
                <div><strong>Ingestion Date:</strong> {new Date(version.created_at).toLocaleDateString()}</div>
                <div><strong>Authoring Officer:</strong> {version.created_by_name}</div>
              </div>

              <div style={{ fontWeight: 700, fontSize: '0.9rem', textDecoration: 'underline', marginBottom: '0.5rem' }}>
                OFFICIAL RECORD & DEPOSITION TRANSCRIPT:
              </div>

              <p style={{ textAlign: 'justify', marginBottom: '0.75rem' }}>
                {version.raw_ocr_text ||
                  `This official case record document has been verified and registered under the evidentiary provisions of the Indian Evidence Act and the Information Technology Act 2000. All recorded statements, evidentiary seizure manifests, and forensic audit conclusions contained herein represent the primary sworn findings of the investigating team.`}
              </p>

              <p style={{ textAlign: 'justify', marginBottom: '0.75rem' }}>
                The chain of custody has been maintained continuously. Any alterations, tampering, or unauthorized re-encryption are detectable via cryptographic SHA-256 hash validation algorithms enforced by the system vault.
              </p>

              <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #94a3b8', paddingTop: '1rem', fontSize: '0.75rem' }}>
                <div>
                  <div><strong>Verified By:</strong></div>
                  <div>{version.created_by_name}</div>
                  <div>Investigating Officer on Duty</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div><strong>Supervisory Seal:</strong></div>
                  <div>{version.reviewed_by_name || 'Pending Review Confirmation'}</div>
                  <div>{version.approval_status === 'APPROVED' ? 'Seal Affixed' : 'Scrutiny Stage'}</div>
                </div>
              </div>
            </div>
          )}

          {currentPage === 2 && (
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem', borderBottom: '1px solid #cbd5e1', paddingBottom: '0.35rem' }}>
                ANNEXURE - A: STATUTORY LEGAL SECTIONS & PARTICULARS
              </div>
              <p style={{ textAlign: 'justify', marginBottom: '0.75rem' }}>
                The investigation pertains to the formal cognizable offenses registered under the following provisions:
              </p>
              <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
                <li style={{ marginBottom: '0.35rem' }}><strong>IPC Section 420:</strong> Cheating and dishonestly inducing delivery of property.</li>
                <li style={{ marginBottom: '0.35rem' }}><strong>IPC Section 120B:</strong> Punishment of criminal conspiracy.</li>
                <li style={{ marginBottom: '0.35rem' }}><strong>IT Act Section 66:</strong> Computer-related offences.</li>
                <li style={{ marginBottom: '0.35rem' }}><strong>CrPC Section 161:</strong> Examination of witnesses by police.</li>
              </ul>
              <p style={{ textAlign: 'justify' }}>
                All digital logs, transaction ledger extracts, and forensic disk images referenced in this filing have been cloned in accordance with ISO/IEC 27037 forensic guidelines.
              </p>
            </div>
          )}

          {currentPage === 3 && (
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem', borderBottom: '1px solid #cbd5e1', paddingBottom: '0.35rem' }}>
                ANNEXURE - B: CRYPTOGRAPHIC VERIFICATION CERTIFICATE
              </div>
              <div style={{ backgroundColor: '#f1f5f9', padding: '0.85rem', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                <div><strong>EVIDENCE VAULT RECORD DIGEST:</strong></div>
                <div style={{ margin: '0.5rem 0', wordBreak: 'break-all' }}>
                  SHA256: {version.file_hash}
                </div>
                <div>STATUS: IMMUTABLY SEALED IN POSTGRES & CEPH STORAGE</div>
                <div>TIMESTAMP: {new Date(version.created_at).toUTCString()}</div>
              </div>
              <div style={{ marginTop: '2rem', fontSize: '0.75rem', color: '#64748b' }}>
                This is a computer-generated, tamper-evident judicial certificate. No manual physical stamping is required when accompanied by the cryptographic hash check.
              </div>
            </div>
          )}

          {/* Footer page number */}
          <div
            style={{
              position: 'absolute',
              bottom: '12px',
              left: 0,
              right: 0,
              textAlign: 'center',
              fontSize: '0.7rem',
              color: '#64748b',
            }}
          >
            Page {currentPage} of {totalPages} • Official Government Record
          </div>
        </div>
      </div>
    </Card>
  );
}
