import { INITIAL_DOCUMENTS, INITIAL_INTEGRITY_CHECKS } from '../data/mockData';
import { generateSha256 } from '../utils/formatters';
import { logAuditEvent } from './auditService';
import { getStoredCases } from './caseService';
import api from './api';

const DOCS_KEY = 'dms_documents';

export function getStoredDocuments() {
  const data = localStorage.getItem(DOCS_KEY);
  if (!data) {
    localStorage.setItem(DOCS_KEY, JSON.stringify(INITIAL_DOCUMENTS));
    return INITIAL_DOCUMENTS;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_DOCUMENTS;
  }
}

export function saveStoredDocuments(docs) {
  localStorage.setItem(DOCS_KEY, JSON.stringify(docs));
}

// Background simulation of OCR + AI structured extraction pipeline
function triggerBackgroundAiProcessing(docId, versionId) {
  setTimeout(() => {
    const docs = getStoredDocuments();
    const docIndex = docs.findIndex((d) => d.id === docId);
    if (docIndex === -1) return;

    const doc = docs[docIndex];
    const version = doc.versions.find((v) => v.id === versionId);
    if (!version) return;

    // Simulate successful OCR and Ollama LLM extraction
    version.raw_ocr_text = `OFFICIAL PROCEEDINGS & POLICE RECORDS - ${doc.case_number}\nDocument Reference: ${doc.title}\nJurisdiction: Special Operations Division\nExtracted Content: Detailed deposition and verified field inventory.\nSections invoked: IPC 420, IPC 120B, CrPC 161.\nVerified by investigating officer on duty.`;
    version.structured_data = {
      fir_number: doc.case_number.replace('FIR-', '').slice(0, 9),
      incident_date: new Date().toISOString().slice(0, 10),
      police_station: 'Central Command Cyber Cell',
      complainant: 'State / Institutional Complainant',
      accused: 'Primary Suspect named in Case Diary',
      ipc_sections: ['IPC 420 (Cheating)', 'IPC 120B (Criminal Conspiracy)', 'CrPC Sec 161'],
      document_type: doc.document_type,
      summary: `Automated OCR and LLM extraction completed for ${doc.title}. Evidence integrity verified with SHA-256 seal.`,
      confidence_score: '97.8%',
    };

    doc.processing_status = 'READY';
    doc.updated_at = new Date().toISOString();
    saveStoredDocuments(docs);

    // Also register in integrity checks registry
    try {
      const intKey = 'dms_integrity_checks';
      const intData = localStorage.getItem(intKey);
      const checks = intData ? JSON.parse(intData) : INITIAL_INTEGRITY_CHECKS;
      checks.unshift({
        id: `int-${Date.now()}`,
        document_id: doc.id,
        document_title: doc.title,
        version_id: version.id,
        version_number: version.version_number,
        case_number: doc.case_number,
        expected_hash: version.file_hash,
        actual_hash: version.file_hash,
        status: 'MATCH',
        checked_at: new Date().toISOString(),
        checked_by: 'Automated Pipeline Checksum Daemon',
      });
      localStorage.setItem(intKey, JSON.stringify(checks));
    } catch {
      // ignore
    }

    logAuditEvent({
      action: 'UPDATE',
      document_id: doc.id,
      document_title: doc.title,
      case_id: doc.case_id,
      case_number: doc.case_number,
      result: 'SUCCESS',
      details: {
        stage: 'OCR & AI Extraction Pipeline',
        status: 'READY',
        confidence: '97.8%',
      },
      current_hash: version.file_hash,
    });
  }, 3500); // Transitions to READY after 3.5 seconds
}

export const documentService = {
  getDocuments: async (filters = {}) => {
    const docs = getStoredDocuments();
    let filtered = [...docs];

    if (filters.caseId) {
      filtered = filtered.filter((d) => d.case_id === filters.caseId);
    }
    if (filters.documentType && filters.documentType !== 'ALL') {
      filtered = filtered.filter((d) => d.document_type === filters.documentType);
    }
    if (filters.processingStatus && filters.processingStatus !== 'ALL') {
      filtered = filtered.filter((d) => d.processing_status === filters.processingStatus);
    }
    if (filters.approvalStatus && filters.approvalStatus !== 'ALL') {
      filtered = filtered.filter((d) => d.approval_status === filters.approvalStatus);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.case_number.toLowerCase().includes(q) ||
          d.document_type.toLowerCase().includes(q) ||
          d.uploaded_by_name?.toLowerCase().includes(q)
      );
    }

    filtered.sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at));
    return filtered;
  },

  getDocumentById: async (docId) => {
    const docs = getStoredDocuments();
    const found = docs.find((d) => d.id === docId);
    if (!found) {
      throw new Error(`Document with ID '${docId}' was not found.`);
    }
    return found;
  },

  uploadDocument: async ({
    caseId,
    title,
    documentType,
    file,
    userId,
    userName,
    userBadge,
  }) => {
    const cases = getStoredCases();
    const caseObj = cases.find((c) => c.id === caseId);
    if (!caseObj) throw new Error('Selected case was not found.');

    if (caseObj.status === 'CLOSED') {
      throw new Error('Cannot upload new documents to a CLOSED case record.');
    }

    const docId = `doc-${Date.now()}`;
    const versionId = `ver-${Date.now()}-1`;
    const versionNumber = '1.0';
    const fileHash = generateSha256(file ? file.name : title);
    const fileSize = file ? file.size : 1240000;
    const storagePath = `${caseId}/${docId}/${versionNumber}.pdf`;

    const newVersion = {
      id: versionId,
      version_number: versionNumber,
      file_hash: fileHash,
      storage_path: storagePath,
      file_size_bytes: fileSize,
      created_by_id: userId,
      created_by_name: userName || 'Inspector Vikram Singh',
      created_at: new Date().toISOString(),
      change_summary: 'Initial certified PDF deposition upload.',
      approval_status: 'DRAFT',
      raw_ocr_text: null,
      structured_data: null,
    };

    const newDoc = {
      id: docId,
      case_id: caseId,
      case_number: caseObj.case_number,
      case_title: caseObj.title,
      title: title.trim(),
      document_type: documentType,
      processing_status: 'PROCESSING',
      approval_status: 'DRAFT',
      current_version_id: versionId,
      current_version_number: versionNumber,
      uploaded_by: userId,
      uploaded_by_name: userName || 'Inspector Vikram Singh',
      file_size_bytes: fileSize,
      storage_path: storagePath,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      versions: [newVersion],
    };

    const docs = getStoredDocuments();
    saveStoredDocuments([newDoc, ...docs]);

    logAuditEvent({
      action: 'UPLOAD',
      document_id: newDoc.id,
      document_title: newDoc.title,
      case_id: caseObj.id,
      case_number: caseObj.case_number,
      result: 'SUCCESS',
      details: {
        version: versionNumber,
        file_size: fileSize,
        document_type: documentType,
      },
      current_hash: fileHash,
    });

    // Start background OCR + Ollama LLM simulation
    triggerBackgroundAiProcessing(docId, versionId);

    return newDoc;
  },

  uploadNewVersion: async ({
    documentId,
    changeSummary,
    file,
    userId,
    userName,
  }) => {
    const docs = getStoredDocuments();
    const docIndex = docs.findIndex((d) => d.id === documentId);
    if (docIndex === -1) throw new Error('Document not found.');

    const doc = docs[docIndex];
    const cases = getStoredCases();
    const caseObj = cases.find((c) => c.id === doc.case_id);
    if (caseObj && caseObj.status === 'CLOSED') {
      throw new Error('Case is CLOSED. Uploading new versions is restricted.');
    }

    const previousVersion = doc.versions[doc.versions.length - 1];
    const prevVersionNum = parseFloat(doc.current_version_number || '1.0');
    const nextVersionNum = (prevVersionNum + 1.0).toFixed(1);
    const newVersionId = `ver-${Date.now()}-${doc.versions.length + 1}`;
    const fileHash = generateSha256(file ? file.name : `${doc.title}-v${nextVersionNum}`);
    const fileSize = file ? file.size : doc.file_size_bytes;
    const storagePath = `${doc.case_id}/${doc.id}/${nextVersionNum}.pdf`;

    const newVersion = {
      id: newVersionId,
      version_number: nextVersionNum,
      file_hash: fileHash,
      storage_path: storagePath,
      file_size_bytes: fileSize,
      created_by_id: userId,
      created_by_name: userName || 'Inspector Vikram Singh',
      created_at: new Date().toISOString(),
      change_summary: changeSummary.trim(),
      approval_status: 'DRAFT',
      raw_ocr_text: null,
      structured_data: null,
    };

    doc.versions.push(newVersion);
    doc.current_version_id = newVersionId;
    doc.current_version_number = nextVersionNum;
    doc.processing_status = 'PROCESSING';
    doc.approval_status = 'DRAFT';
    doc.updated_at = new Date().toISOString();

    saveStoredDocuments(docs);

    logAuditEvent({
      action: 'VERSION_CREATE',
      document_id: doc.id,
      document_title: doc.title,
      case_id: doc.case_id,
      case_number: doc.case_number,
      result: 'SUCCESS',
      details: {
        new_version: nextVersionNum,
        change_summary: changeSummary,
      },
      previous_hash: previousVersion.file_hash,
      current_hash: fileHash,
    });

    triggerBackgroundAiProcessing(doc.id, newVersionId);
    return doc;
  },

  submitForReview: async (documentId, versionId = null) => {
    const docs = getStoredDocuments();
    const docIndex = docs.findIndex((d) => d.id === documentId);
    if (docIndex === -1) throw new Error('Document not found.');

    const doc = docs[docIndex];
    const targetVersion = versionId
      ? doc.versions.find((v) => v.id === versionId)
      : doc.versions.find((v) => v.id === doc.current_version_id);

    if (!targetVersion) throw new Error('Version not found.');

    targetVersion.approval_status = 'SUBMITTED';
    doc.approval_status = 'SUBMITTED';
    doc.updated_at = new Date().toISOString();
    saveStoredDocuments(docs);

    logAuditEvent({
      action: 'SUBMIT_REVIEW',
      document_id: doc.id,
      document_title: doc.title,
      case_id: doc.case_id,
      case_number: doc.case_number,
      result: 'SUCCESS',
      details: { version: targetVersion.version_number },
      current_hash: targetVersion.file_hash,
    });

    return doc;
  },

  approveDocument: async (documentId, versionId, reviewerNotes = '', reviewerName = 'ACP Rajeshwar Sharma') => {
    const docs = getStoredDocuments();
    const docIndex = docs.findIndex((d) => d.id === documentId);
    if (docIndex === -1) throw new Error('Document not found.');

    const doc = docs[docIndex];
    const targetVersion = doc.versions.find((v) => v.id === versionId) || doc.versions[doc.versions.length - 1];

    targetVersion.approval_status = 'APPROVED';
    targetVersion.reviewed_by_name = reviewerName;
    targetVersion.review_notes = reviewerNotes || 'Approved following administrative scrutiny.';
    targetVersion.review_date = new Date().toISOString();

    doc.approval_status = 'APPROVED';
    doc.updated_at = new Date().toISOString();
    saveStoredDocuments(docs);

    logAuditEvent({
      action: 'APPROVE',
      document_id: doc.id,
      document_title: doc.title,
      case_id: doc.case_id,
      case_number: doc.case_number,
      result: 'SUCCESS',
      details: {
        version: targetVersion.version_number,
        reviewer: reviewerName,
        notes: reviewerNotes,
      },
      current_hash: targetVersion.file_hash,
    });

    return doc;
  },

  rejectDocument: async (documentId, versionId, rejectionReason, reviewerName = 'ACP Rajeshwar Sharma') => {
    if (!rejectionReason || !rejectionReason.trim()) {
      throw new Error('A detailed justification reason is mandatory for rejection.');
    }

    const docs = getStoredDocuments();
    const docIndex = docs.findIndex((d) => d.id === documentId);
    if (docIndex === -1) throw new Error('Document not found.');

    const doc = docs[docIndex];
    const targetVersion = doc.versions.find((v) => v.id === versionId) || doc.versions[doc.versions.length - 1];

    targetVersion.approval_status = 'REJECTED';
    targetVersion.reviewed_by_name = reviewerName;
    targetVersion.review_notes = rejectionReason.trim();
    targetVersion.review_date = new Date().toISOString();

    doc.approval_status = 'REJECTED';
    doc.updated_at = new Date().toISOString();
    saveStoredDocuments(docs);

    logAuditEvent({
      action: 'REJECT',
      document_id: doc.id,
      document_title: doc.title,
      case_id: doc.case_id,
      case_number: doc.case_number,
      result: 'SUCCESS',
      details: {
        version: targetVersion.version_number,
        reviewer: reviewerName,
        reason: rejectionReason,
      },
      current_hash: targetVersion.file_hash,
    });

    return doc;
  },

  recordDocumentView: async (documentId) => {
    try {
      const doc = await documentService.getDocumentById(documentId);
      logAuditEvent({
        action: 'VIEW',
        document_id: doc.id,
        document_title: doc.title,
        case_id: doc.case_id,
        case_number: doc.case_number,
        result: 'SUCCESS',
        details: { mode: 'SECURE_VIEWER' },
        current_hash: doc.versions[doc.versions.length - 1]?.file_hash,
      });
    } catch {
      // ignore
    }
  },

  recordDocumentDownload: async (documentId, reason = 'Official Court Brief Preparation') => {
    try {
      const doc = await documentService.getDocumentById(documentId);
      logAuditEvent({
        action: 'DOWNLOAD',
        document_id: doc.id,
        document_title: doc.title,
        case_id: doc.case_id,
        case_number: doc.case_number,
        result: 'SUCCESS',
        details: { reason, export_type: 'WATERMARKED_PDF' },
        current_hash: doc.versions[doc.versions.length - 1]?.file_hash,
      });
    } catch {
      // ignore
    }
  },
};
