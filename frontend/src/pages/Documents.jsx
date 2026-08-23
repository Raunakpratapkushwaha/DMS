import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { documentService } from '../services/documentService';
import { getStoredCases } from '../services/caseService';
import { DOCUMENT_TYPES, DOCUMENT_TYPE_LABELS, DOC_PROCESSING_STATUS, DOC_APPROVAL_STATUS } from '../constants';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import HashDisplay from '../components/common/HashDisplay';
import SearchInput from '../components/common/SearchInput';
import Button from '../components/common/Button';
import Pagination from '../components/common/Pagination';
import DocumentUploadModal from '../components/documents/DocumentUploadModal';
import { formatDate } from '../utils/formatters';
import { FileText, UploadCloud, Eye } from 'lucide-react';

export default function Documents() {
  const { isInvestigator } = useAuth();

  const [documents, setDocuments] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [caseFilter, setCaseFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [processingFilter, setProcessingFilter] = useState('ALL');
  const [approvalFilter, setApprovalFilter] = useState('ALL');
  const [sortColumn, setSortColumn] = useState('created_at');
  const [sortDirection, setSortDirection] = useState('desc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Modal
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const allCases = getStoredCases();
      setCases(allCases);

      const docs = await documentService.getDocuments({
        caseId: caseFilter || undefined,
        documentType: typeFilter,
        processingStatus: processingFilter,
        approvalStatus: approvalFilter,
        search,
      });
      setDocuments(docs);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [caseFilter, typeFilter, processingFilter, approvalFilter, search]);

  const handleSort = (key) => {
    if (sortColumn === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(key);
      setSortDirection('asc');
    }
  };

  const sortedDocs = useMemo(() => {
    const sorted = [...documents];
    sorted.sort((a, b) => {
      let aVal = a[sortColumn];
      let bVal = b[sortColumn];

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = (bVal || '').toLowerCase();
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [documents, sortColumn, sortDirection]);

  const paginatedDocs = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedDocs.slice(start, start + pageSize);
  }, [sortedDocs, currentPage, pageSize]);

  const columns = [
    {
      key: 'title',
      header: 'Document Caption',
      sortable: true,
      render: (row) => (
        <div>
          <Link to={`/documents/${row.id}`} className="cell-primary-link">
            {row.title}
          </Link>
          <div className="text-xs text-muted" style={{ marginTop: '2px' }}>
            Author: {row.uploaded_by_name || 'Investigating Officer'}
          </div>
        </div>
      ),
    },
    {
      key: 'case_number',
      header: 'Case Record',
      sortable: true,
      render: (row) => (
        <Link to={`/cases/${row.case_id}`} className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
          {row.case_number}
        </Link>
      ),
    },
    {
      key: 'document_type',
      header: 'Classification',
      sortable: true,
      render: (row) => <span className="text-xs font-medium">{row.document_type}</span>,
    },
    {
      key: 'current_version_number',
      header: 'Version',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-xs">v{row.current_version_number || '1.0'}</span>
      ),
    },
    {
      key: 'processing_status',
      header: 'OCR / AI Pipeline',
      sortable: true,
      render: (row) => <StatusBadge status={row.processing_status} />,
    },
    {
      key: 'approval_status',
      header: 'Approval Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.approval_status} />,
    },
    {
      key: 'file_hash',
      header: 'SHA-256 Hash',
      render: (row) => (
        <HashDisplay hash={row.versions?.[row.versions.length - 1]?.file_hash} />
      ),
    },
    {
      key: 'created_at',
      header: 'Ingested On',
      sortable: true,
      render: (row) => <span className="text-xs text-muted">{formatDate(row.created_at)}</span>,
    },
    {
      key: 'actions',
      header: 'Action',
      cellStyle: { textAlign: 'right' },
      render: (row) => (
        <Link to={`/documents/${row.id}`} className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <Eye size={13} />
          <span>Inspect</span>
        </Link>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Cryptographic Document Vault</h1>
          <p className="page-description">
            Central repository of judicial evidence files, FIR depositions, seizure memos, and OCR extracted intelligence with SHA-256 seals.
          </p>
        </div>

        <div className="page-actions">
          {isInvestigator && (
            <Button
              variant="primary"
              onClick={() => setIsUploadModalOpen(true)}
              icon={UploadCloud}
            >
              Ingest New Document
            </Button>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="table-toolbar">
        <div className="toolbar-left">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Search by caption, case number, or author..."
            onClear={() => setSearch('')}
          />

          <select
            className="form-select"
            value={caseFilter}
            onChange={(e) => {
              setCaseFilter(e.target.value);
              setCurrentPage(1);
            }}
            style={{ width: 'auto', minWidth: '180px', height: '34px', fontSize: '0.8125rem' }}
            aria-label="Filter by case"
          >
            <option value="">All Case Files</option>
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.case_number}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            style={{ width: 'auto', minWidth: '160px', height: '34px', fontSize: '0.8125rem' }}
            aria-label="Filter by document type"
          >
            <option value="ALL">All Types</option>
            {Object.entries(DOCUMENT_TYPE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            value={approvalFilter}
            onChange={(e) => {
              setApprovalFilter(e.target.value);
              setCurrentPage(1);
            }}
            style={{ width: 'auto', minWidth: '160px', height: '34px', fontSize: '0.8125rem' }}
            aria-label="Filter by approval status"
          >
            <option value="ALL">All Approvals</option>
            {Object.values(DOC_APPROVAL_STATUS).map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-right text-xs text-muted">
          Showing <span className="font-semibold">{sortedDocs.length}</span> vault records
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <DataTable
          columns={columns}
          data={paginatedDocs}
          loading={loading}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={handleSort}
          emptyTitle="No Documents Found"
          emptyMessage="No documents matched the active vault search criteria."
        />
        <Pagination
          currentPage={currentPage}
          totalItems={sortedDocs.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Ingest Document Modal */}
      <DocumentUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onDocumentUploaded={(newDoc) => {
          setDocuments((prev) => [newDoc, ...prev]);
        }}
      />
    </div>
  );
}
