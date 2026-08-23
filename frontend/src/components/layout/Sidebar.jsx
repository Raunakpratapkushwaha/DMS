import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Search,
  CheckSquare,
  History,
  ShieldCheck,
  AlertOctagon,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getStoredDocuments } from '../../services/documentService';
import { getStoredFailures } from '../../services/adminService';
import { ROLES } from '../../constants';

export default function Sidebar({ isOpen, onClose }) {
  const { currentUser, isSuperAdmin, isReviewer } = useAuth();
  const [reviewCount, setReviewCount] = useState(0);
  const [failureCount, setFailureCount] = useState(0);

  useEffect(() => {
    const updateCounts = () => {
      try {
        const docs = getStoredDocuments();
        const pending = docs.filter(
          (d) => d.approval_status === 'SUBMITTED' || d.approval_status === 'UNDER_REVIEW'
        ).length;
        setReviewCount(pending);

        const fails = getStoredFailures();
        setFailureCount(fails.length);
      } catch {
        // ignore
      }
    };

    updateCounts();
    const interval = setInterval(updateCounts, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <aside className={`app-sidebar ${isOpen ? 'open' : ''}`} aria-label="Sidebar navigation">
      {/* Brand Header */}
      <div className="sidebar-header">
        <div className="gov-emblem-badge" title="National Law Enforcement Registry">
          SEC
        </div>
        <div className="sidebar-brand-text">
          <span className="sidebar-brand-title">Secure DMS</span>
          <span className="sidebar-brand-sub">Law Enforcement Vault</span>
        </div>
      </div>

      {/* Navigation Sections */}
      <nav className="sidebar-nav">
        <div className="nav-section-title">Core Operations</div>

        <NavLink
          to="/"
          end
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <LayoutDashboard size={17} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/cases"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <Briefcase size={17} />
          <span>Cases</span>
        </NavLink>

        <NavLink
          to="/documents"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <FileText size={17} />
          <span>Documents</span>
        </NavLink>

        <NavLink
          to="/search"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <Search size={17} />
          <span>Search</span>
        </NavLink>

        {/* Review Queue (Supervisors / Reviewers / Admin) */}
        {(isReviewer || isSuperAdmin) && (
          <NavLink
            to="/review-queue"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <CheckSquare size={17} />
            <span>Review Queue</span>
            {reviewCount > 0 && <span className="nav-item-badge warning">{reviewCount}</span>}
          </NavLink>
        )}

        <div className="nav-section-title" style={{ marginTop: '0.75rem' }}>
          Security & Audit
        </div>

        <NavLink
          to="/audit"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <History size={17} />
          <span>Audit Timeline</span>
        </NavLink>

        <NavLink
          to="/integrity"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <ShieldCheck size={17} />
          <span>Integrity Verification</span>
        </NavLink>

        <NavLink
          to="/failures"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <AlertOctagon size={17} />
          <span>Processing Failures</span>
          {failureCount > 0 && <span className="nav-item-badge danger">{failureCount}</span>}
        </NavLink>

        {/* Administration (Admin only) */}
        {isSuperAdmin && (
          <>
            <div className="nav-section-title" style={{ marginTop: '0.75rem' }}>
              System Governance
            </div>
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Settings size={17} />
              <span>Administration</span>
            </NavLink>
          </>
        )}
      </nav>

      {/* Footer / Tamper-Evident Verification Banner */}
      <div className="sidebar-footer">
        <div className="security-seal-tag">
          <ShieldAlert size={13} />
          <span>Cryptographic Vault</span>
        </div>
        <div>SHA-256 Tamper-Evident Ledger Active • Internal Gov Network</div>
      </div>
    </aside>
  );
}
