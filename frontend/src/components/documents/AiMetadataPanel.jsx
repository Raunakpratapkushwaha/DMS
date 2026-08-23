import React, { useState } from 'react';
import Card from '../common/Card';
import Button from '../common/Button';
import { Cpu, FileText, ChevronDown, ChevronUp, Copy, Check, Sparkles } from 'lucide-react';
import { copyToClipboard } from '../../utils/formatters';

export default function AiMetadataPanel({
  structuredData,
  rawOcrText,
  processingStatus = 'READY',
  versionNumber = '1.0',
}) {
  const [showRawOcr, setShowRawOcr] = useState(false);
  const [copiedOcr, setCopiedOcr] = useState(false);

  const handleCopyOcr = async () => {
    if (rawOcrText) {
      await copyToClipboard(rawOcrText);
      setCopiedOcr(true);
      setTimeout(() => setCopiedOcr(false), 2000);
    }
  };

  const isProcessing = processingStatus === 'PROCESSING';

  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <Cpu size={18} style={{ color: 'var(--primary)' }} />
          <span>AI-Extracted Metadata & Pipeline Intelligence</span>
        </div>
      }
      subtitle={`Automated extraction for Version ${versionNumber} via Tesseract OCR + Ollama (DeepSeek-R1-Distill)`}
      actions={
        <div className="flex items-center gap-2">
          {structuredData?.confidence_score && (
            <span className="badge badge-success" title="Model Extraction Confidence Score">
              Confidence: {structuredData.confidence_score}
            </span>
          )}
          {rawOcrText && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowRawOcr((prev) => !prev)}
              icon={showRawOcr ? ChevronUp : ChevronDown}
            >
              {showRawOcr ? 'Hide Raw OCR' : 'View Raw OCR'}
            </Button>
          )}
        </div>
      }
    >
      {isProcessing ? (
        <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <div className="font-semibold text-sm" style={{ marginBottom: '4px' }}>
            Pipeline In Progress (Tesseract OCR & Ollama LLM Parsing)...
          </div>
          <p className="text-xs text-muted">
            The system is executing optical character recognition and extracting structured entities. This view updates automatically upon completion.
          </p>
        </div>
      ) : !structuredData ? (
        <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
          No AI structured metadata available for this version.
        </div>
      ) : (
        <div>
          <div className="ai-meta-grid">
            <div className="ai-meta-row">
              <span className="ai-meta-label">FIR / Case Reference</span>
              <span className={`ai-meta-val ${!structuredData.fir_number ? 'empty' : ''}`}>
                {structuredData.fir_number || 'Not Available'}
              </span>
            </div>

            <div className="ai-meta-row">
              <span className="ai-meta-label">Incident / Registration Date</span>
              <span className={`ai-meta-val ${!structuredData.incident_date ? 'empty' : ''}`}>
                {structuredData.incident_date || 'Not Available'}
              </span>
            </div>

            <div className="ai-meta-row">
              <span className="ai-meta-label">Police Station / Unit</span>
              <span className={`ai-meta-val ${!structuredData.police_station ? 'empty' : ''}`}>
                {structuredData.police_station || 'Not Available'}
              </span>
            </div>

            <div className="ai-meta-row">
              <span className="ai-meta-label">Complainant / Deponent</span>
              <span className={`ai-meta-val ${!structuredData.complainant ? 'empty' : ''}`}>
                {structuredData.complainant || 'Not Available'}
              </span>
            </div>

            <div className="ai-meta-row">
              <span className="ai-meta-label">Accused / Suspect(s)</span>
              <span className={`ai-meta-val ${!structuredData.accused ? 'empty' : ''}`}>
                {structuredData.accused || 'Not Available'}
              </span>
            </div>

            <div className="ai-meta-row">
              <span className="ai-meta-label">Classified Document Type</span>
              <span className={`ai-meta-val ${!structuredData.document_type ? 'empty' : ''}`}>
                {structuredData.document_type || 'Not Available'}
              </span>
            </div>
          </div>

          {/* Invoked Law Sections */}
          <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)' }}>
            <div className="ai-meta-label" style={{ marginBottom: '0.4rem' }}>
              Identified Legal Sections (IPC / IT Act / CrPC)
            </div>
            {structuredData.ipc_sections && structuredData.ipc_sections.length > 0 ? (
              <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                {structuredData.ipc_sections.map((sec, idx) => (
                  <span
                    key={idx}
                    style={{
                      padding: '0.2rem 0.6rem',
                      backgroundColor: '#e0f2fe',
                      color: '#0369a1',
                      border: '1px solid #bae6fd',
                      borderRadius: 'var(--radius-xs)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                    }}
                  >
                    {sec}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-muted text-xs font-italic">No legal sections identified in deposition text.</span>
            )}
          </div>

          {/* AI Executive Summary */}
          {structuredData.summary && (
            <div style={{ marginTop: '0.75rem', padding: '0.75rem 1rem', backgroundColor: '#f8fafc', borderLeft: '3px solid var(--primary)', borderRadius: '0 var(--radius-xs) var(--radius-xs) 0' }}>
              <div className="ai-meta-label" style={{ marginBottom: '0.25rem' }}>
                Executive Extraction Summary
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-primary)', marginBottom: 0, lineHeight: 1.5 }}>
                {structuredData.summary}
              </p>
            </div>
          )}

          {/* Raw OCR Text Drawer */}
          {showRawOcr && rawOcrText && (
            <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
              <div className="flex items-center justify-between" style={{ marginBottom: '0.5rem' }}>
                <span className="font-semibold text-xs text-muted uppercase">
                  Raw Optical Character Recognition (OCR) Stream
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyOcr}
                  icon={copiedOcr ? Check : Copy}
                >
                  {copiedOcr ? 'Copied to Clipboard' : 'Copy Raw OCR Text'}
                </Button>
              </div>
              <pre
                style={{
                  maxHeight: '220px',
                  overflowY: 'auto',
                  padding: '0.85rem',
                  backgroundColor: '#0f172a',
                  color: '#e2e8f0',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.75rem',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {rawOcrText}
              </pre>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
