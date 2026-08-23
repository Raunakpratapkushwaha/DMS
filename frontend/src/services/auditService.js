import { INITIAL_AUDIT_LOGS } from '../data/mockData';

const AUDIT_KEY = 'dms_audit_logs';

export function getStoredAuditLogs() {
  const data = localStorage.getItem(AUDIT_KEY);
  if (!data) {
    localStorage.setItem(AUDIT_KEY, JSON.stringify(INITIAL_AUDIT_LOGS));
    return INITIAL_AUDIT_LOGS;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_AUDIT_LOGS;
  }
}

export function saveStoredAuditLogs(logs) {
  localStorage.setItem(AUDIT_KEY, JSON.stringify(logs));
}

export function logAuditEvent({
  user_id,
  user_name,
  user_role,
  user_department,
  ip_address = '10.14.88.23',
  action,
  document_id = null,
  document_title = null,
  case_id = null,
  case_number = null,
  result = 'SUCCESS',
  details = null,
  previous_hash = null,
  current_hash = null,
}) {
  const currentLogs = getStoredAuditLogs();
  
  // Try retrieving user from localStorage if not passed
  if (!user_name) {
    try {
      const uStr = localStorage.getItem('dms_current_user');
      if (uStr) {
        const u = JSON.parse(uStr);
        user_id = u.id;
        user_name = u.name;
        user_role = u.role;
        user_department = u.department;
      }
    } catch {
      // ignore
    }
  }

  const newLog = {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    user_id: user_id || 'SYS-PIPELINE',
    user_name: user_name || 'System Daemon',
    user_role: user_role || 'SYSTEM',
    user_department: user_department || 'Automated Records Engine',
    ip_address,
    action,
    document_id,
    document_title,
    case_id,
    case_number,
    result,
    details,
    previous_hash,
    current_hash: current_hash || (previous_hash ? previous_hash : 'N/A'),
  };

  const updated = [newLog, ...currentLogs];
  saveStoredAuditLogs(updated);
  return newLog;
}

export const auditService = {
  getAuditLogs: async (filters = {}) => {
    const logs = getStoredAuditLogs();
    let filtered = [...logs];

    if (filters.action) {
      filtered = filtered.filter((l) => l.action === filters.action);
    }
    if (filters.result) {
      filtered = filtered.filter((l) => l.result === filters.result);
    }
    if (filters.userId) {
      filtered = filtered.filter((l) => l.user_id === filters.userId);
    }
    if (filters.caseId) {
      filtered = filtered.filter((l) => l.case_id === filters.caseId);
    }
    if (filters.documentId) {
      filtered = filtered.filter((l) => l.document_id === filters.documentId);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      filtered = filtered.filter(
        (l) =>
          l.user_name?.toLowerCase().includes(q) ||
          l.action?.toLowerCase().includes(q) ||
          l.case_number?.toLowerCase().includes(q) ||
          l.document_title?.toLowerCase().includes(q)
      );
    }
    if (filters.startDate) {
      filtered = filtered.filter((l) => new Date(l.timestamp) >= new Date(filters.startDate));
    }
    if (filters.endDate) {
      const end = new Date(filters.endDate);
      end.setHours(23, 59, 59, 999);
      filtered = filtered.filter((l) => new Date(l.timestamp) <= end);
    }

    return filtered;
  },

  log: logAuditEvent,
};
