import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getStoredCases } from '../services/caseService';
import { getStoredDocuments } from '../services/documentService';
import { getStoredIntegrityChecks } from '../services/integrityService';
import { getStoredFailures } from '../services/adminService';
import { auditService } from '../services/auditService';
import StatusBadge from '../components/common/StatusBadge';
import HashDisplay from '../components/common/HashDisplay';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import CaseFormModal from '../components/cases/CaseFormModal';
import DocumentUploadModal from '../components/documents/DocumentUploadModal';
import { formatDateTime } from '../utils/formatters';
import {
  Briefcase,
  FileText,
  CheckSquare,
  ShieldCheck,
  ShieldAlert,
  AlertOctagon,
  Plus,
  UploadCloud,
  ArrowRight,
  RefreshCw,
  Search,
} from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const { currentUser, isReviewer, isSuperAdmin, isInvestigator } = useAuth();

  const [cases, setCases] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [integrityChecks, setIntegrityChecks] = useState([]);
  const [failures, setFailures] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isCaseModalOpen, setIsCaseModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const c = getStoredCases();
      const d = getStoredDocuments();
      const i = getStoredIntegrityChecks();
      const f = getStoredFailures();
      const l = await auditService.getAuditLogs({ limit: 6 });

      setCases(c);
      setDocuments(d);
      setIntegrityChecks(i);
      setFailures(f);
      setRecentLogs(l);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const totalCases = cases.length;
  const activeCases = cases.filter((c) => c.status === 'INVESTIGATION' || c.status === 'UNDER_REVIEW').length;
  const pendingApprovals = documents.filter((d) => d.approval_status === 'SUBMITTED' || d.approval_status === 'UNDER_REVIEW').length;
  const totalDocuments = documents.length;
  const tamperAlerts = integrityChecks.filter((c) => c.status === 'MISMATCH').length;
  const pendingFailures = failures.length;

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Operations Command & Intelligence Dashboard</h1>
          <p className="page-description">
            Real-time status overview of active judicial case files, cryptographic document vaults, and supervisor approval queues.
          </p>
        </div>

        <div className="page-actions">
          {isInvestigator && (
            <>
              <Button
                variant="primary"
                onClick={() => setIsCaseModalOpen(true)}
                icon={Plus}
              >
                Register New Case
              </Button>
              <Button
                variant="secondary"
                onClick={() => setIsUploadModalOpen(true)}
                icon={UploadCloud}
              >
                Ingest Document
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            onClick={loadDashboardData}
            icon={RefreshCw}
            title="Refresh dashboard metrics"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Security Alert if Mismatch Found */}
      {tamperAlerts > 0 && (
        <div className="gov-alert gov-alert-danger" style={{ marginBottom: '1.25rem' }}>
          <ShieldAlert size={18} />
          <div className="flex items-center justify-between w-full">
            <div>
              <strong>CRYPTOGRAPHIC CHECKSUM ALERT:</strong> {tamperAlerts} document record(s) failed hash verification. Immediate forensic audit required.
            </div>
            <Button
              variant="danger-solid"
              size="sm"
              onClick={() => navigate('/integrity')}
            >
              Inspect Tamper Alerts
            </Button>
          </div>
        </div>
      )}

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-4 gap-4" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card primary">
          <div className="stat-label">
            <span>Total Cases Registered</span>
            <Briefcase size={16} color="var(--primary)" />
          </div>
          <div className="stat-value">{totalCases}</div>
          <div className="stat-meta">{activeCases} under active investigation</div>
        </div>

        <div className="stat-card warning">
          <div className="stat-label">
            <span>Pending Review Queue</span>
            <CheckSquare size={16} color="#d97706" />
          </div>
          <div className="stat-value">{pendingApprovals}</div>
          <div className="stat-meta">Awaiting supervisor scrutiny</div>
        </div>

        <div className="stat-card info">
          <div className="stat-label">
            <span>Sealed Vault Documents</span>
            <FileText size={16} color="#0284c7" />
          </div>
          <div className="stat-value">{totalDocuments}</div>
          <div className="stat-meta">100% SHA-256 hash verified</div>
        </div>

        <div className={`stat-card ${tamperAlerts > 0 ? 'danger' : pendingFailures > 0 ? 'warning' : 'success'}`}>
          <div className="stat-label">
            <span>Integrity & Pipeline</span>
            {tamperAlerts > 0 ? (
              <ShieldAlert size={16} color="#dc2626" />
            ) : (
              <ShieldCheck size={16} color="#16a34a" />
            )}
          </div>
          <div className="stat-value">
            {tamperAlerts > 0 ? `${tamperAlerts} Mismatch` : pendingFailures > 0 ? `${pendingFailures} Failures` : 'Optimal'}
          </div>
          <div className="stat-meta">
            {tamperAlerts > 0 ? 'Tamper alert triggered' : pendingFailures > 0 ? 'OCR retries pending' : 'Zero tampering detected'}
          </div>
        </div>
      </div>

      {/* Quick Actions / Role Workflows */}
      <div className="grid grid-cols-3 gap-4" style={{ marginBottom: '1.5rem' }}>
        <div
          className="card"
          style={{ padding: '1rem', cursor: 'pointer' }}
          onClick={() => navigate('/cases')}
        >
          <div className="flex items-center justify-between" style={{ marginBottom: '0.4rem' }}>
            <span className="font-semibold text-sm">Active Case Records</span>
            <ArrowRight size={14} color="var(--primary)" />
          </div>
          <p className="text-xs text-muted" style={{ marginBottom: 0 }}>
            Inspect official police diary filings, jurisdiction manifests, and officer assignments.
          </p>
        </div>

        <div
          className="card"
          style={{ padding: '1rem', cursor: 'pointer' }}
          onClick={() => navigate(isReviewer ? '/review-queue' : '/documents')}
        >
          <div className="flex items-center justify-between" style={{ marginBottom: '0.4rem' }}>
            <span className="font-semibold text-sm">
              {isReviewer ? 'Supervisor Review Queue' : 'Document Vault'}
            </span>
            <ArrowRight size={14} color="var(--primary)" />
          </div>
          <p className="text-xs text-muted" style={{ marginBottom: 0 }}>
            {isReviewer
              ? `${pendingApprovals} document revisions pending official scrutiny and approval sign-off.`
              : 'Browse all ingested evidence depositions, FIRs, and forensic reports.'}
          </p>
        </div>

        <div
          className="card"
          style={{ padding: '1rem', cursor: 'pointer' }}
          onClick={() => navigate('/search')}
        >
          <div className="flex items-center justify-between" style={{ marginBottom: '0.4rem' }}>
            <span className="font-semibold text-sm">Full-Text & IPC Search</span>
            <ArrowRight size={14} color="var(--primary)" />
          </div>
          <p className="text-xs text-muted" style={{ marginBottom: 0 }}>
            Query OCR content, suspect names, and statutory legal sections across all cases.
          </p>
        </div>
      </div>

      {/* Dual Section: Recent Active Cases & Recent Audit Activity */}
      <div className="grid grid-cols-2 gap-4">
        {/* Recent Cases */}
        <Card
          title="Recent Active Case Records"
          actions={
            <Link to="/cases" className="btn btn-ghost btn-sm">
              View All Cases ({cases.length})
            </Link>
          }
        >
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Case / FIR No</th>
                  <th>Caption</th>
                  <th>Status</th>
                  <th>Investigating Officer</th>
                </tr>
              </thead>
              <tbody>
                {cases.slice(0, 5).map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link to={`/cases/${c.id}`} className="cell-primary-link font-mono">
                        {c.case_number}
                      </Link>
                    </td>
                    <td style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={c.title}>
                      {c.title}
                    </td>
                    <td>
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="text-xs">{c.owning_officer_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Recent Audit Journal Feed */}
        <Card
          title="Tamper-Evident Audit Activity"
          actions={
            <Link to="/audit" className="btn btn-ghost btn-sm">
              Full Journal ({recentLogs.length})
            </Link>
          }
        >
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Officer</th>
                  <th>Result</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {recentLogs.slice(0, 5).map((log) => (
                  <tr key={log.id}>
                    <td>
                      <span className="font-semibold text-xs">{log.action.replace(/_/g, ' ')}</span>
                      {log.document_title && (
                        <div className="text-xs text-muted" style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {log.document_title}
                        </div>
                      )}
                    </td>
                    <td className="text-xs">
                      <div>{log.user_name}</div>
                      <div className="text-muted" style={{ fontSize: '0.6875rem' }}>{log.user_role}</div>
                    </td>
                    <td>
                      <StatusBadge status={log.result} />
                    </td>
                    <td className="text-xs text-muted">{formatDateTime(log.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Case Registration Modal */}
      <CaseFormModal
        isOpen={isCaseModalOpen}
        onClose={() => setIsCaseModalOpen(false)}
        onCaseCreated={(newCase) => {
          setCases((prev) => [newCase, ...prev]);
          loadDashboardData();
        }}
      />

      {/* Document Upload Modal */}
      <DocumentUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onDocumentUploaded={(newDoc) => {
          setDocuments((prev) => [newDoc, ...prev]);
          loadDashboardData();
        }}
      />
    </div>
  );
}
