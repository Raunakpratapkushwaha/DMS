import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { caseService } from '../services/caseService';
import { documentService } from '../services/documentService';
import { auditService } from '../services/auditService';
import { CASE_STATUS } from '../constants';
import StatusBadge from '../components/common/StatusBadge';
import HashDisplay from '../components/common/HashDisplay';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Tabs from '../components/common/Tabs';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Modal from '../components/common/Modal';
import Textarea from '../components/common/Textarea';
import CaseLifecycleStepper from '../components/cases/CaseLifecycleStepper';
import OfficerAssignModal from '../components/cases/OfficerAssignModal';
import DocumentUploadModal from '../components/documents/DocumentUploadModal';
import AuditTimelineView from '../components/audit/AuditTimelineView';
import { formatDate, formatDateTime } from '../utils/formatters';
import {
  Briefcase,
  FileText,
  Users,
  History,
  Lock,
  Plus,
  UploadCloud,
  UserPlus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Eye,
} from 'lucide-react';

export default function CaseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, isReviewer, isInvestigator, isSuperAdmin } = useAuth();
  const { success, error: showError } = useNotification();

  const [caseData, setCaseData] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  // Modals & Dialogs
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [statusChangeModalOpen, setStatusChangeModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState('');
  const [statusReason, setStatusReason] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);

  const loadCaseDetails = async () => {
    setLoading(true);
    try {
      const c = await caseService.getCaseById(id);
      setCaseData(c);

      const docs = await documentService.getDocuments({ caseId: c.id });
      setDocuments(docs);

      const logs = await auditService.getAuditLogs({ caseId: c.id });
      setAuditLogs(logs);
    } catch (err) {
      showError('Case Not Found', err.message);
      navigate('/cases');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCaseDetails();
  }, [id]);

  if (loading || !caseData) {
    return <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>Loading judicial case record...</div>;
  }

  const isClosed = caseData.status === CASE_STATUS.CLOSED;

  const handleStatusChangeSubmit = async () => {
    if (!targetStatus) return;
    setStatusLoading(true);
    try {
      const updated = await caseService.updateCaseStatus(caseData.id, targetStatus, statusReason);
      setCaseData(updated);
      success('Case Status Updated', `Case record status transitioned to ${targetStatus}.`);
      setStatusChangeModalOpen(false);
      setStatusReason('');
      loadCaseDetails();
    } catch (err) {
      showError('Status Update Failed', err.message);
    } finally {
      setStatusLoading(false);
    }
  };

  const handleRemoveOfficer = async (userId, officerName) => {
    try {
      const updated = await caseService.removeOfficerAssignment(caseData.id, userId);
      setCaseData(updated);
      success('Assignment Removed', `${officerName} removed from active case assignments.`);
    } catch (err) {
      showError('Removal Failed', err.message);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Case Overview', icon: Briefcase },
    { id: 'documents', label: 'Documents & Evidence', icon: FileText, count: documents.length },
    { id: 'officers', label: 'Investigating Personnel', icon: Users, count: caseData.assigned_officers?.length || 1 },
    { id: 'audit', label: 'Audit Activity Trail', icon: History, count: auditLogs.length },
  ];

  return (
    <div>
      {/* Back link */}
      <div style={{ marginBottom: '0.75rem' }}>
        <Link to="/cases" className="btn btn-ghost btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <ArrowLeft size={14} />
          <span>Return to Cases Registry</span>
        </Link>
      </div>

      {/* Case Header Card */}
      <div className="card" style={{ marginBottom: '1.25rem', padding: '1.25rem' }}>
        <div className="flex items-start justify-between gap-4" style={{ flexWrap: 'wrap' }}>
          <div>
            <div className="flex items-center gap-2" style={{ marginBottom: '0.35rem' }}>
              <span className="font-mono font-bold text-sm" style={{ backgroundColor: '#1e3a5f', color: '#ffffff', padding: '2px 8px', borderRadius: 'var(--radius-xs)' }}>
                {caseData.case_number}
              </span>
              <StatusBadge status={caseData.status} />
              {isClosed && (
                <span className="badge badge-neutral" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Lock size={11} /> RECORD LOCKED
                </span>
              )}
            </div>
            <h1 style={{ fontSize: '1.375rem', fontWeight: 700, margin: '0.2rem 0' }}>
              {caseData.title}
            </h1>
            <div className="text-xs text-muted" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <span>Jurisdiction: <strong>{caseData.jurisdiction}</strong></span>
              <span>Lead Officer: <strong>{caseData.owning_officer_name}</strong> ({caseData.owning_officer_badge})</span>
              <span>Incident Date: <strong>{formatDate(caseData.incident_date)}</strong></span>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-2">
            {!isClosed && isInvestigator && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsUploadModalOpen(true)}
                  icon={UploadCloud}
                >
                  Ingest PDF
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsAssignModalOpen(true)}
                  icon={UserPlus}
                >
                  Assign Officer
                </Button>
              </>
            )}

            {/* Lifecycle Status Progression */}
            {(isReviewer || isSuperAdmin) && !isClosed && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  if (caseData.status === 'CREATED') setTargetStatus('INVESTIGATION');
                  else if (caseData.status === 'INVESTIGATION') setTargetStatus('UNDER_REVIEW');
                  else if (caseData.status === 'UNDER_REVIEW') setTargetStatus('APPROVED');
                  else if (caseData.status === 'APPROVED') setTargetStatus('CLOSED');
                  setStatusChangeModalOpen(true);
                }}
              >
                Advance Status
              </Button>
            )}

            {isSuperAdmin && !isClosed && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setTargetStatus('CLOSED');
                  setStatusChangeModalOpen(true);
                }}
                icon={Lock}
              >
                Close & Lock Case
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Closed Record Advisory */}
      {isClosed && (
        <div className="gov-alert gov-alert-warning" style={{ marginBottom: '1.25rem' }}>
          <Lock size={18} />
          <div>
            <strong>IMMUTABLE RETENTION LOCK:</strong> This case record is marked CLOSED. All attached evidence documents and version histories are permanently locked against additions or modifications.
          </div>
        </div>
      )}

      {/* Lifecycle Stepper */}
      <CaseLifecycleStepper currentStatus={caseData.status} />

      {/* Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-2 gap-4">
          <Card title="Administrative & Investigation Particulars">
            <div className="flex flex-col gap-3" style={{ fontSize: '0.8125rem' }}>
              <div>
                <span className="text-xs text-muted uppercase font-semibold">Case Title / Caption</span>
                <p className="font-medium" style={{ marginTop: '2px' }}>{caseData.title}</p>
              </div>
              <div>
                <span className="text-xs text-muted uppercase font-semibold">Police Station / Unit</span>
                <p className="font-medium" style={{ marginTop: '2px' }}>{caseData.jurisdiction}</p>
              </div>
              <div>
                <span className="text-xs text-muted uppercase font-semibold">Primary Investigating Officer</span>
                <p className="font-medium" style={{ marginTop: '2px' }}>
                  {caseData.owning_officer_name} • Badge {caseData.owning_officer_badge}
                </p>
              </div>
              <div>
                <span className="text-xs text-muted uppercase font-semibold">Registration Date</span>
                <p className="font-medium" style={{ marginTop: '2px' }}>{formatDateTime(caseData.created_at)}</p>
              </div>
            </div>
          </Card>

          <Card title="Legal Scope & Statutory Sections">
            <div className="flex flex-col gap-3">
              <div>
                <span className="text-xs text-muted uppercase font-semibold">Invoked Sections (IPC / IT Act / CrPC)</span>
                <div className="flex gap-1" style={{ marginTop: '6px', flexWrap: 'wrap' }}>
                  {caseData.ipc_sections && caseData.ipc_sections.length > 0 ? (
                    caseData.ipc_sections.map((ipc, i) => (
                      <span key={i} className="badge badge-info" style={{ fontSize: '0.75rem', padding: '3px 8px' }}>
                        {ipc}
                      </span>
                    ))
                  ) : (
                    <span className="text-muted text-xs">No specific sections tagged.</span>
                  )}
                </div>
              </div>

              <div>
                <span className="text-xs text-muted uppercase font-semibold">Investigation Summary & Scope</span>
                <p style={{ fontSize: '0.8125rem', marginTop: '4px', lineHeight: 1.5, color: 'var(--text-secondary)' }}>
                  {caseData.description || 'No detailed background scope entered during initial registration.'}
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: DOCUMENTS */}
      {activeTab === 'documents' && (
        <Card
          title={`Evidentiary Documents (${documents.length})`}
          subtitle="All documents are hashed and protected with tamper-evident audit validation."
          actions={
            !isClosed && isInvestigator ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsUploadModalOpen(true)}
                icon={UploadCloud}
              >
                Upload Document
              </Button>
            ) : null
          }
        >
          {documents.length === 0 ? (
            <div className="text-muted text-sm" style={{ padding: '2rem', textAlign: 'center' }}>
              No documents uploaded to this case file yet.
            </div>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Document Caption</th>
                    <th>Type</th>
                    <th>Version</th>
                    <th>Processing</th>
                    <th>Approval Status</th>
                    <th>SHA-256 Hash</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <Link to={`/documents/${doc.id}`} className="cell-primary-link">
                          {doc.title}
                        </Link>
                      </td>
                      <td>
                        <span className="text-xs font-medium">{doc.document_type}</span>
                      </td>
                      <td>
                        <span className="font-semibold text-xs">v{doc.current_version_number || '1.0'}</span>
                      </td>
                      <td>
                        <StatusBadge status={doc.processing_status} />
                      </td>
                      <td>
                        <StatusBadge status={doc.approval_status} />
                      </td>
                      <td>
                        <HashDisplay hash={doc.versions?.[doc.versions.length - 1]?.file_hash} />
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Link to={`/documents/${doc.id}`} className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Eye size={13} />
                          <span>View</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* TAB 3: ASSIGNED OFFICERS */}
      {activeTab === 'officers' && (
        <Card
          title="Assigned Investigation & Prosecution Team"
          subtitle="Personnel granted official chain-of-custody clearance on this case."
          actions={
            !isClosed && isInvestigator ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAssignModalOpen(true)}
                icon={UserPlus}
              >
                Assign Officer
              </Button>
            ) : null
          }
        >
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Officer Name</th>
                  <th>Badge Number</th>
                  <th>System Role</th>
                  <th>Assignment Mandate</th>
                  <th>Assigned Date</th>
                  {!isClosed && isSuperAdmin && <th style={{ textAlign: 'right' }}>Action</th>}
                </tr>
              </thead>
              <tbody>
                {(caseData.assigned_officers || []).map((officer) => (
                  <tr key={officer.user_id}>
                    <td>
                      <div className="font-semibold text-xs">{officer.name}</div>
                    </td>
                    <td>
                      <span className="font-mono text-xs">{officer.badge}</span>
                    </td>
                    <td>
                      <span className="badge badge-neutral">{officer.role}</span>
                    </td>
                    <td>
                      <span className="font-medium text-xs">{officer.assignment_type}</span>
                    </td>
                    <td className="text-xs text-muted">
                      {formatDate(officer.assigned_at)}
                    </td>
                    {!isClosed && isSuperAdmin && (
                      <td style={{ textAlign: 'right' }}>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleRemoveOfficer(officer.user_id, officer.name)}
                          disabled={caseData.assigned_officers.length <= 1}
                          title="Remove assignment"
                        >
                          Remove
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 4: AUDIT ACTIVITY */}
      {activeTab === 'audit' && (
        <Card
          title="Case Evidence Audit Trail"
          subtitle="Complete chronological journal of all actions executed on this case record."
        >
          <AuditTimelineView logs={auditLogs} />
        </Card>
      )}

      {/* Officer Assignment Modal */}
      <OfficerAssignModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        caseId={caseData.id}
        currentAssignments={caseData.assigned_officers || []}
        onOfficerAssigned={(updated) => setCaseData(updated)}
      />

      {/* Ingest Document Modal */}
      <DocumentUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        preselectedCaseId={caseData.id}
        onDocumentUploaded={(newDoc) => {
          setDocuments((prev) => [newDoc, ...prev]);
          loadCaseDetails();
        }}
      />

      {/* Status Progression Modal */}
      <Modal
        isOpen={statusChangeModalOpen}
        onClose={() => setStatusChangeModalOpen(false)}
        title={`Update Case Lifecycle Status: ${targetStatus}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setStatusChangeModalOpen(false)} disabled={statusLoading}>
              Cancel
            </Button>
            <Button
              variant={targetStatus === 'CLOSED' ? 'danger-solid' : 'primary'}
              onClick={handleStatusChangeSubmit}
              loading={statusLoading}
            >
              Confirm Status Transition
            </Button>
          </>
        }
      >
        <div className="gov-alert gov-alert-warning">
          <AlertTriangle size={16} />
          <div>
            Transitioning case status to <strong>{targetStatus}</strong> will be logged in the permanent audit trail.
            {targetStatus === 'CLOSED' && (
              <p style={{ marginTop: '4px', fontWeight: 600 }}>
                Closing this case will permanently lock all associated documents and assignments.
              </p>
            )}
          </div>
        </div>

        <Textarea
          label="Administrative Justification / Officer Remarks"
          value={statusReason}
          onChange={(e) => setStatusReason(e.target.value)}
          placeholder="e.g. Investigation concluded; charge sheet approved by Public Prosecutor."
          rows={3}
          helperText="Reason is recorded into the judicial journal."
        />
      </Modal>
    </div>
  );
}
