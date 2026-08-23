// System-wide Roles
export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  SYSTEM_ADMIN: 'SYSTEM_ADMIN',
  INVESTIGATING_OFFICER: 'INVESTIGATING_OFFICER',
  REVIEWING_OFFICER: 'REVIEWING_OFFICER',
  SUPERVISOR: 'SUPERVISOR',
  PROSECUTOR: 'PROSECUTOR',
  LEGAL_OFFICER: 'LEGAL_OFFICER',
};

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: 'Super Administrator',
  [ROLES.SYSTEM_ADMIN]: 'System Administrator',
  [ROLES.INVESTIGATING_OFFICER]: 'Investigating Officer (IO)',
  [ROLES.REVIEWING_OFFICER]: 'Reviewing Officer / Inspector',
  [ROLES.SUPERVISOR]: 'Supervising Officer',
  [ROLES.PROSECUTOR]: 'Public Prosecutor',
  [ROLES.LEGAL_OFFICER]: 'Legal Officer',
};

// Case Lifecycle Statuses
export const CASE_STATUS = {
  CREATED: 'CREATED',
  INVESTIGATION: 'INVESTIGATION',
  UNDER_REVIEW: 'UNDER_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  CLOSED: 'CLOSED',
};

export const CASE_STATUS_ORDER = [
  CASE_STATUS.CREATED,
  CASE_STATUS.INVESTIGATION,
  CASE_STATUS.UNDER_REVIEW,
  CASE_STATUS.APPROVED,
  CASE_STATUS.CLOSED,
];

// Document Processing Pipeline Statuses
export const DOC_PROCESSING_STATUS = {
  PROCESSING: 'PROCESSING',
  READY: 'READY',
  PROCESSING_FAILED: 'PROCESSING_FAILED',
};

// Document Review & Approval Workflow Statuses
export const DOC_APPROVAL_STATUS = {
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
};

// Document Types
export const DOCUMENT_TYPES = {
  FIR: 'FIR',
  CHARGE_SHEET: 'CHARGE_SHEET',
  WITNESS_STATEMENT: 'WITNESS_STATEMENT',
  FORENSIC_REPORT: 'FORENSIC_REPORT',
  EVIDENCE_LOG: 'EVIDENCE_LOG',
  SEIZURE_MEMO: 'SEIZURE_MEMO',
  COURT_ORDER: 'COURT_ORDER',
  POST_MORTEM: 'POST_MORTEM',
  BAIL_APPLICATION: 'BAIL_APPLICATION',
};

export const DOCUMENT_TYPE_LABELS = {
  [DOCUMENT_TYPES.FIR]: 'First Information Report (FIR)',
  [DOCUMENT_TYPES.CHARGE_SHEET]: 'Final Police Charge Sheet',
  [DOCUMENT_TYPES.WITNESS_STATEMENT]: 'Witness Statement (u/s 161 CrPC)',
  [DOCUMENT_TYPES.FORENSIC_REPORT]: 'Forensic & Ballistics Report',
  [DOCUMENT_TYPES.EVIDENCE_LOG]: 'Chain of Custody Evidence Log',
  [DOCUMENT_TYPES.SEIZURE_MEMO]: 'Property Seizure Memo (Panchnama)',
  [DOCUMENT_TYPES.COURT_ORDER]: 'Judicial Magistrate Court Order',
  [DOCUMENT_TYPES.POST_MORTEM]: 'Post-Mortem Autopsy Examination',
  [DOCUMENT_TYPES.BAIL_APPLICATION]: 'Bail Opposition & Legal Brief',
};

// Assignment Types
export const ASSIGNMENT_TYPES = {
  LEAD_INVESTIGATOR: 'Lead Investigator',
  INVESTIGATOR: 'Investigating Officer',
  SUPERVISOR: 'Supervising Inspector',
  LEGAL_COUNSEL: 'Prosecution Counsel',
  FORENSIC_EXPERT: 'Forensic Analyst',
};

// Audit Action Types
export const AUDIT_ACTIONS = {
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  CASE_CREATE: 'CASE_CREATE',
  CASE_UPDATE: 'CASE_UPDATE',
  CASE_ASSIGN: 'CASE_ASSIGN',
  CASE_CLOSE: 'CASE_CLOSE',
  UPLOAD: 'UPLOAD',
  VIEW: 'VIEW',
  DOWNLOAD: 'DOWNLOAD',
  VERSION_CREATE: 'VERSION_CREATE',
  SUBMIT_REVIEW: 'SUBMIT_REVIEW',
  APPROVE: 'APPROVE',
  REJECT: 'REJECT',
  DENIED_ACCESS: 'DENIED_ACCESS',
  UNAUTHORIZED_ATTEMPT: 'UNAUTHORIZED_ATTEMPT',
  INTEGRITY_CHECK: 'INTEGRITY_CHECK',
  PROCESSING_FAILURE: 'PROCESSING_FAILURE',
  RETRY: 'RETRY',
  USER_CREATE: 'USER_CREATE',
  SYSTEM_CONFIG_UPDATE: 'SYSTEM_CONFIG_UPDATE',
};

// Integrity Check Statuses
export const INTEGRITY_STATUS = {
  MATCH: 'MATCH',
  MISMATCH: 'MISMATCH',
};

// Failure Stages
export const FAILURE_STAGES = {
  OCR_FAILURE: 'OCR Failure',
  AI_EXTRACTION_FAILURE: 'AI Extraction Failure',
  TIMEOUT: 'Timeout',
  INVALID_JSON: 'Invalid JSON',
  STORAGE_ERROR: 'Ceph Storage Error',
};

// Jurisdictions
export const JURISDICTIONS = [
  'New Delhi - Special Cell (Lodhi Colony)',
  'South Delhi - Crime Branch (R.K. Puram)',
  'Central Delhi - Cyber Crime Unit',
  'Mumbai - Crime Intelligence Unit (CIU)',
  'Bangalore - Central Investigation Department (CID)',
  'Kolkata - Anti-Corruption Branch',
  'Hyderabad - Cyberabad Police Commissionarate',
  'Chennai - Central Crime Branch (CCB)',
];

// Standard Police Departments
export const DEPARTMENTS = [
  'Crime Branch',
  'Special Cell / Anti-Terror',
  'Cyber Crime Division',
  'Economic Offences Wing (EOW)',
  'Forensic Science Laboratory (FSL)',
  'Directorate of Prosecution',
  'Vigilance & Anti-Corruption',
  'Magisterial Records Section',
];
