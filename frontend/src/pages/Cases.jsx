import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { caseService } from '../services/caseService';
import { JURISDICTIONS, CASE_STATUS } from '../constants';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import SearchInput from '../components/common/SearchInput';
import Button from '../components/common/Button';
import Select from '../components/common/Select';
import Pagination from '../components/common/Pagination';
import CaseFormModal from '../components/cases/CaseFormModal';
import { formatDate } from '../utils/formatters';
import { Briefcase, Plus, Filter, Eye, Users } from 'lucide-react';

export default function Cases() {
  const { isInvestigator } = useAuth();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [jurisdictionFilter, setJurisdictionFilter] = useState('ALL');
  const [sortColumn, setSortColumn] = useState('created_at');
  const [sortDirection, setSortDirection] = useState('desc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const loadCases = async () => {
    setLoading(true);
    try {
      const data = await caseService.getCases({
        status: statusFilter,
        jurisdiction: jurisdictionFilter,
        search,
      });
      setCases(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases();
  }, [statusFilter, jurisdictionFilter, search]);

  const handleSort = (key) => {
    if (sortColumn === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(key);
      setSortDirection('asc');
    }
  };

  const sortedCases = useMemo(() => {
    const sorted = [...cases];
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
  }, [cases, sortColumn, sortDirection]);

  const paginatedCases = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedCases.slice(start, start + pageSize);
  }, [sortedCases, currentPage, pageSize]);

  const columns = [
    {
      key: 'case_number',
      header: 'Case / FIR Number',
      sortable: true,
      render: (row) => (
        <Link to={`/cases/${row.id}`} className="cell-primary-link font-mono">
          {row.case_number}
        </Link>
      ),
    },
    {
      key: 'title',
      header: 'Case Caption / Description',
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-semibold text-xs">{row.title}</div>
          {row.ipc_sections && row.ipc_sections.length > 0 && (
            <div className="flex gap-1" style={{ marginTop: '3px', flexWrap: 'wrap' }}>
              {row.ipc_sections.slice(0, 3).map((ipc, i) => (
                <span key={i} className="badge badge-info" style={{ fontSize: '0.625rem', padding: '1px 4px' }}>
                  {ipc}
                </span>
              ))}
              {row.ipc_sections.length > 3 && (
                <span className="text-muted text-xs">+{row.ipc_sections.length - 3}</span>
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'jurisdiction',
      header: 'Police Jurisdiction',
      sortable: true,
      render: (row) => <span className="text-xs">{row.jurisdiction}</span>,
    },
    {
      key: 'owning_officer_name',
      header: 'Lead Officer',
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-medium text-xs">{row.owning_officer_name}</div>
          <div className="text-muted" style={{ fontSize: '0.6875rem' }}>{row.owning_officer_badge}</div>
        </div>
      ),
    },
    {
      key: 'assigned_officers',
      header: 'Team',
      render: (row) => (
        <div className="flex items-center gap-1 text-xs text-muted" title={`${row.assigned_officers?.length || 1} Officers Assigned`}>
          <Users size={13} />
          <span>{row.assigned_officers?.length || 1}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Lifecycle Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'created_at',
      header: 'Registered On',
      sortable: true,
      render: (row) => <span className="text-xs text-muted">{formatDate(row.created_at)}</span>,
    },
    {
      key: 'actions',
      header: 'Action',
      cellStyle: { textAlign: 'right' },
      render: (row) => (
        <Link to={`/cases/${row.id}`} className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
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
          <h1 className="page-title">Judicial Case Records Registry</h1>
          <p className="page-description">
            Complete central repository of active and archived criminal investigations, police diary registers, and evidentiary filings.
          </p>
        </div>

        <div className="page-actions">
          {isInvestigator && (
            <Button
              variant="primary"
              onClick={() => setIsCreateModalOpen(true)}
              icon={Plus}
            >
              Register New Case
            </Button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="table-toolbar">
        <div className="toolbar-left">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Search by FIR number, subject, or lead officer..."
            onClear={() => setSearch('')}
          />

          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            style={{ width: 'auto', minWidth: '160px', height: '34px', fontSize: '0.8125rem' }}
            aria-label="Filter by case status"
          >
            <option value="ALL">All Statuses</option>
            {Object.values(CASE_STATUS).map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, ' ')}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            value={jurisdictionFilter}
            onChange={(e) => {
              setJurisdictionFilter(e.target.value);
              setCurrentPage(1);
            }}
            style={{ width: 'auto', minWidth: '190px', height: '34px', fontSize: '0.8125rem' }}
            aria-label="Filter by jurisdiction station"
          >
            <option value="ALL">All Jurisdictions</option>
            {JURISDICTIONS.map((j) => (
              <option key={j} value={j}>
                {j}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-right text-xs text-muted">
          Showing <span className="font-semibold">{sortedCases.length}</span> matching case records
        </div>
      </div>

      {/* Case Data Table */}
      <div className="card">
        <DataTable
          columns={columns}
          data={paginatedCases}
          loading={loading}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={handleSort}
          emptyTitle="No Cases Found"
          emptyMessage="No case records matched the active filter criteria."
        />
        <Pagination
          currentPage={currentPage}
          totalItems={sortedCases.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Case Registration Modal */}
      <CaseFormModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCaseCreated={(newCase) => {
          setCases((prev) => [newCase, ...prev]);
        }}
      />
    </div>
  );
}
