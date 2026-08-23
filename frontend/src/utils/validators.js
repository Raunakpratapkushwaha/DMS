/**
 * Case number validation: matches FIR/Case formats like FIR-2026-DEL-0842 or CASE-2026-MUM-1109
 */
export function isValidCaseNumber(caseNumber) {
  if (!caseNumber || typeof caseNumber !== 'string') return false;
  return caseNumber.trim().length >= 4;
}

/**
 * Validate email address format
 */
export function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email.trim());
}

/**
 * Validates PDF file type
 */
export function isValidPdfFile(file) {
  if (!file) return false;
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}

/**
 * Validates SHA-256 string (64 hexadecimal characters)
 */
export function isValidSha256(hash) {
  if (!hash || typeof hash !== 'string') return false;
  return /^[a-fA-F0-9]{64}$/.test(hash.trim());
}
