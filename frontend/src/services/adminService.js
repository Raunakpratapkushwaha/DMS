import { INITIAL_FAILURES, SYSTEM_CONFIG } from '../data/mockData';
import { getStoredUsers, saveStoredUsers } from './authService';
import { getStoredDocuments, saveStoredDocuments } from './documentService';
import { logAuditEvent } from './auditService';

const FAILURES_KEY = 'dms_processing_failures';
const CONFIG_KEY = 'dms_system_config';

export function getStoredFailures() {
  const data = localStorage.getItem(FAILURES_KEY);
  if (!data) {
    localStorage.setItem(FAILURES_KEY, JSON.stringify(INITIAL_FAILURES));
    return INITIAL_FAILURES;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_FAILURES;
  }
}

export function saveStoredFailures(failures) {
  localStorage.setItem(FAILURES_KEY, JSON.stringify(failures));
}

export function getStoredConfig() {
  const data = localStorage.getItem(CONFIG_KEY);
  if (!data) {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(SYSTEM_CONFIG));
    return SYSTEM_CONFIG;
  }
  try {
    return JSON.parse(data);
  } catch {
    return SYSTEM_CONFIG;
  }
}

export function saveStoredConfig(config) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export const adminService = {
  // User Management
  getUsers: async () => {
    return getStoredUsers();
  },

  createUser: async (userData) => {
    const users = getStoredUsers();
    const existing = users.find((u) => u.email.toLowerCase() === userData.email.toLowerCase());
    if (existing) throw new Error('User email is already registered.');

    const newUser = {
      id: `usr-${Date.now()}`,
      name: userData.name.trim(),
      badge: userData.badge.trim(),
      email: userData.email.trim(),
      role: userData.role,
      department: userData.department,
      is_active: true,
      created_at: new Date().toISOString(),
    };

    saveStoredUsers([...users, newUser]);

    logAuditEvent({
      action: 'USER_CREATE',
      result: 'SUCCESS',
      details: {
        created_user: newUser.name,
        badge: newUser.badge,
        role: newUser.role,
        department: newUser.department,
      },
    });

    return newUser;
  },

  updateUserStatus: async (userId, isActive) => {
    const users = getStoredUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index === -1) throw new Error('User not found.');

    users[index].is_active = isActive;
    saveStoredUsers(users);

    logAuditEvent({
      action: 'USER_CREATE',
      result: 'SUCCESS',
      details: {
        target_user: users[index].name,
        is_active: isActive,
      },
    });

    return users[index];
  },

  updateUserRole: async (userId, newRole, newDepartment) => {
    const users = getStoredUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index === -1) throw new Error('User not found.');

    users[index].role = newRole;
    if (newDepartment) users[index].department = newDepartment;
    saveStoredUsers(users);

    logAuditEvent({
      action: 'USER_CREATE',
      result: 'SUCCESS',
      details: {
        target_user: users[index].name,
        updated_role: newRole,
      },
    });

    return users[index];
  },

  // Configuration
  getConfig: async () => {
    return getStoredConfig();
  },

  updateConfig: async (newConfig) => {
    saveStoredConfig(newConfig);
    logAuditEvent({
      action: 'SYSTEM_CONFIG_UPDATE',
      result: 'SUCCESS',
      details: { updated_keys: Object.keys(newConfig) },
    });
    return newConfig;
  },

  // Processing Failures & Retry
  getFailures: async () => {
    return getStoredFailures();
  },

  retryProcessing: async (failureId, officerName = 'Inspector Vikram Singh') => {
    const failures = getStoredFailures();
    const fIndex = failures.findIndex((f) => f.id === failureId);
    if (fIndex === -1) throw new Error('Failure record not found.');

    const failure = failures[fIndex];
    if (failure.retry_count >= failure.max_retries) {
      throw new Error('Maximum retry threshold reached (3/3). Manual review required by Technical Forensics.');
    }

    failure.retry_count += 1;
    failure.last_attempt = new Date().toISOString();
    failure.status = 'RETRYING';
    saveStoredFailures(failures);

    logAuditEvent({
      action: 'RETRY',
      document_id: failure.document_id,
      document_title: failure.document_title,
      case_id: failure.case_id,
      case_number: failure.case_number,
      result: 'SUCCESS',
      details: {
        attempt_number: failure.retry_count,
        failure_stage: failure.failure_stage,
      },
    });

    // Simulate recovery
    return new Promise((resolve) => {
      setTimeout(() => {
        const currentFailures = getStoredFailures();
        const updatedIndex = currentFailures.findIndex((f) => f.id === failureId);
        if (updatedIndex !== -1) {
          currentFailures.splice(updatedIndex, 1);
          saveStoredFailures(currentFailures);
        }

        // Update document status to READY
        const docs = getStoredDocuments();
        const docIndex = docs.findIndex((d) => d.id === failure.document_id);
        if (docIndex !== -1) {
          docs[docIndex].processing_status = 'READY';
          const ver = docs[docIndex].versions[docs[docIndex].versions.length - 1];
          if (ver) {
            ver.raw_ocr_text = `RECOVERED FORENSIC LOG\nExtracted via secondary pipeline parser.\nCase: ${failure.case_number}\nAll data validated.`;
            ver.structured_data = {
              fir_number: failure.case_number.replace('FIR-', ''),
              incident_date: '2025-11-20',
              police_station: 'Cyber Crime CID Bangalore',
              complainant: 'Municipal Cloud Security Operation Center',
              accused: 'Ransomware Operator',
              ipc_sections: ['IT Act Sec 66', 'IT Act 66F', 'IPC 384'],
              document_type: 'EVIDENCE_LOG',
              summary: 'Recovered binary decryption log following pipeline retry.',
              confidence_score: '94.5%',
            };
          }
          saveStoredDocuments(docs);
        }

        resolve({ success: true, message: 'Processing pipeline executed and resolved successfully.' });
      }, 2000);
    });
  },
};
