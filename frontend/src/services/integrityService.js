import { INITIAL_INTEGRITY_CHECKS } from '../data/mockData';
import { getStoredDocuments } from './documentService';
import { logAuditEvent } from './auditService';

const INTEGRITY_KEY = 'dms_integrity_checks';

export function getStoredIntegrityChecks() {
  const data = localStorage.getItem(INTEGRITY_KEY);
  if (!data) {
    localStorage.setItem(INTEGRITY_KEY, JSON.stringify(INITIAL_INTEGRITY_CHECKS));
    return INITIAL_INTEGRITY_CHECKS;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_INTEGRITY_CHECKS;
  }
}

export function saveStoredIntegrityChecks(checks) {
  localStorage.setItem(INTEGRITY_KEY, JSON.stringify(checks));
}

export const integrityService = {
  getIntegrityChecks: async () => {
    const checks = getStoredIntegrityChecks();
    return checks.sort((a, b) => new Date(b.checked_at) - new Date(a.checked_at));
  },

  verifyDocumentIntegrity: async (documentId, versionId, simulateTamper = false, officerName = 'Inspector Vikram Singh') => {
    const docs = getStoredDocuments();
    const doc = docs.find((d) => d.id === documentId);
    if (!doc) throw new Error('Document not found for integrity verification.');

    const ver = doc.versions.find((v) => v.id === versionId) || doc.versions[doc.versions.length - 1];
    if (!ver) throw new Error('Document version not found.');

    const expectedHash = ver.file_hash;
    // If simulateTamper is true, mutate actual hash by changing last 4 characters
    const actualHash = simulateTamper
      ? expectedHash.slice(0, 60) + 'bad0'
      : expectedHash;

    const status = actualHash === expectedHash ? 'MATCH' : 'MISMATCH';

    const newCheck = {
      id: `int-${Date.now()}`,
      document_id: doc.id,
      document_title: doc.title,
      version_id: ver.id,
      version_number: ver.version_number,
      case_number: doc.case_number,
      expected_hash: expectedHash,
      actual_hash: actualHash,
      status,
      checked_at: new Date().toISOString(),
      checked_by: officerName,
    };

    const checks = getStoredIntegrityChecks();
    saveStoredIntegrityChecks([newCheck, ...checks]);

    logAuditEvent({
      action: 'INTEGRITY_CHECK',
      document_id: doc.id,
      document_title: doc.title,
      case_id: doc.case_id,
      case_number: doc.case_number,
      result: status === 'MATCH' ? 'SUCCESS' : 'WARNING',
      details: {
        status,
        expected: expectedHash,
        actual: actualHash,
        tamper_alert: status === 'MISMATCH' ? 'CRYPTOGRAPHIC CHECKSUM MISMATCH - INVESTIGATION MANDATORY' : 'SEAL INTACT',
      },
      current_hash: actualHash,
    });

    return newCheck;
  },

  runBatchIntegrityCheck: async (officerName = 'Automated Batch Integrity Service') => {
    const docs = getStoredDocuments();
    const checks = getStoredIntegrityChecks();
    const newChecks = [];

    docs.forEach((doc) => {
      const ver = doc.versions[doc.versions.length - 1];
      if (ver) {
        newChecks.push({
          id: `int-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          document_id: doc.id,
          document_title: doc.title,
          version_id: ver.id,
          version_number: ver.version_number,
          case_number: doc.case_number,
          expected_hash: ver.file_hash,
          actual_hash: ver.file_hash,
          status: 'MATCH',
          checked_at: new Date().toISOString(),
          checked_by: officerName,
        });
      }
    });

    saveStoredIntegrityChecks([...newChecks, ...checks]);

    logAuditEvent({
      action: 'INTEGRITY_CHECK',
      result: 'SUCCESS',
      details: { count: newChecks.length, type: 'BATCH_VERIFICATION_ALL_VAULTS' },
    });

    return newChecks;
  },
};
