import { INITIAL_CASES } from '../data/mockData';
import { logAuditEvent } from './auditService';
import api from './api';

const CASES_KEY = 'dms_cases';

export function getStoredCases() {
  const data = localStorage.getItem(CASES_KEY);
  if (!data) {
    localStorage.setItem(CASES_KEY, JSON.stringify(INITIAL_CASES));
    return INITIAL_CASES;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_CASES;
  }
}

export function saveStoredCases(cases) {
  localStorage.setItem(CASES_KEY, JSON.stringify(cases));
}

export const caseService = {
  getCases: async (filters = {}) => {
    // Attempt real API if available
    try {
      const res = await api.get('/cases/');
      if (Array.isArray(res.data) && res.data.length > 0) {
        // If real backend returns data, merge or use
      }
    } catch {
      // ignore
    }

    const cases = getStoredCases();
    let filtered = [...cases];

    if (filters.status && filters.status !== 'ALL') {
      filtered = filtered.filter((c) => c.status === filters.status);
    }
    if (filters.jurisdiction && filters.jurisdiction !== 'ALL') {
      filtered = filtered.filter((c) => c.jurisdiction === filters.jurisdiction);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.case_number.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.owning_officer_name.toLowerCase().includes(q) ||
          c.jurisdiction.toLowerCase().includes(q)
      );
    }

    // Default sort by updated_at descending
    filtered.sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at));
    return filtered;
  },

  getCaseById: async (caseId) => {
    const cases = getStoredCases();
    const found = cases.find((c) => c.id === caseId || c.case_number === caseId);
    if (!found) {
      throw new Error(`Case with ID or Number '${caseId}' was not found.`);
    }
    return found;
  },

  createCase: async (caseData) => {
    const cases = getStoredCases();
    const existing = cases.find((c) => c.case_number.toUpperCase() === caseData.case_number.toUpperCase());
    if (existing) {
      throw new Error(`Case Number '${caseData.case_number}' already exists in registry.`);
    }

    const newCase = {
      id: `case-${Date.now()}`,
      case_number: caseData.case_number.trim().toUpperCase(),
      title: caseData.title.trim(),
      jurisdiction: caseData.jurisdiction,
      status: 'CREATED',
      incident_date: caseData.incident_date || new Date().toISOString().slice(0, 10),
      owning_officer_id: caseData.owning_officer_id,
      owning_officer_name: caseData.owning_officer_name,
      owning_officer_badge: caseData.owning_officer_badge || 'DL-POL-4482',
      description: caseData.description || '',
      ipc_sections: caseData.ipc_sections || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      assigned_officers: [
        {
          user_id: caseData.owning_officer_id,
          name: caseData.owning_officer_name,
          badge: caseData.owning_officer_badge || 'DL-POL-4482',
          role: 'INVESTIGATING_OFFICER',
          assignment_type: 'Lead Investigator',
          assigned_at: new Date().toISOString(),
        },
      ],
    };

    const updated = [newCase, ...cases];
    saveStoredCases(updated);

    logAuditEvent({
      action: 'CASE_CREATE',
      case_id: newCase.id,
      case_number: newCase.case_number,
      result: 'SUCCESS',
      details: {
        title: newCase.title,
        jurisdiction: newCase.jurisdiction,
        owning_officer: newCase.owning_officer_name,
      },
    });

    return newCase;
  },

  updateCaseStatus: async (caseId, newStatus, reason = '') => {
    const cases = getStoredCases();
    const index = cases.findIndex((c) => c.id === caseId);
    if (index === -1) throw new Error('Case not found');

    const oldStatus = cases[index].status;
    cases[index].status = newStatus;
    cases[index].updated_at = new Date().toISOString();

    if (newStatus === 'CLOSED') {
      cases[index].restricted_reason = reason || 'Case marked CLOSED and locked for permanent tamper-evident retention.';
    }

    saveStoredCases(cases);

    logAuditEvent({
      action: newStatus === 'CLOSED' ? 'CASE_CLOSE' : 'CASE_UPDATE',
      case_id: cases[index].id,
      case_number: cases[index].case_number,
      result: 'SUCCESS',
      details: {
        old_status: oldStatus,
        new_status: newStatus,
        reason,
      },
    });

    return cases[index];
  },

  assignOfficer: async (caseId, officerData) => {
    const cases = getStoredCases();
    const index = cases.findIndex((c) => c.id === caseId);
    if (index === -1) throw new Error('Case not found');

    if (cases[index].status === 'CLOSED') {
      throw new Error('Cannot assign officers to a CLOSED case.');
    }

    const currentAssignments = cases[index].assigned_officers || [];
    const exists = currentAssignments.some((o) => o.user_id === officerData.user_id);
    if (exists) {
      throw new Error('This officer is already assigned to this case.');
    }

    const newAssignment = {
      user_id: officerData.user_id,
      name: officerData.name,
      badge: officerData.badge,
      role: officerData.role,
      assignment_type: officerData.assignment_type || 'Investigating Officer',
      assigned_at: new Date().toISOString(),
    };

    cases[index].assigned_officers = [...currentAssignments, newAssignment];
    cases[index].updated_at = new Date().toISOString();
    saveStoredCases(cases);

    logAuditEvent({
      action: 'CASE_ASSIGN',
      case_id: cases[index].id,
      case_number: cases[index].case_number,
      result: 'SUCCESS',
      details: {
        assigned_officer: officerData.name,
        badge: officerData.badge,
        assignment_type: officerData.assignment_type,
      },
    });

    return cases[index];
  },

  removeOfficerAssignment: async (caseId, userId) => {
    const cases = getStoredCases();
    const index = cases.findIndex((c) => c.id === caseId);
    if (index === -1) throw new Error('Case not found');

    if (cases[index].status === 'CLOSED') {
      throw new Error('Cannot modify assignments on a CLOSED case.');
    }

    const removedOfficer = cases[index].assigned_officers.find((o) => o.user_id === userId);
    cases[index].assigned_officers = cases[index].assigned_officers.filter((o) => o.user_id !== userId);
    cases[index].updated_at = new Date().toISOString();
    saveStoredCases(cases);

    logAuditEvent({
      action: 'CASE_UPDATE',
      case_id: cases[index].id,
      case_number: cases[index].case_number,
      result: 'SUCCESS',
      details: {
        removed_officer: removedOfficer?.name || userId,
      },
    });

    return cases[index];
  },
};
