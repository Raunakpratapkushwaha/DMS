/**
 * Formats ISO date string to standard government date format (DD Mon YYYY, HH:mm:ss IST)
 */
export function formatDateTime(isoString) {
  if (!isoString) return 'Not Available';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  } catch {
    return isoString;
  }
}

/**
 * Formats ISO date string to short date (DD Mon YYYY)
 */
export function formatDate(isoString) {
  if (!isoString) return 'Not Available';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoString;
  }
}

/**
 * Truncates SHA-256 hash with copyable representation (e.g. 8f4b...39d1)
 */
export function truncateHash(hash, frontChars = 8, endChars = 8) {
  if (!hash) return 'Not Available';
  if (hash.length <= frontChars + endChars + 3) return hash;
  return `${hash.slice(0, frontChars)}...${hash.slice(-endChars)}`;
}

/**
 * Format bytes to readable size (KB, MB)
 */
export function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  if (!bytes) return 'N/A';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Generate simulated SHA-256 hex string
 */
export function generateSha256(seed = '') {
  let hash = 0;
  const str = seed + '-' + Date.now() + '-' + Math.random();
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  // Generate 64 hex characters
  const hexPart = Math.abs(hash).toString(16).padStart(8, '0');
  const randParts = Array.from({ length: 7 }, () =>
    Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0')
  ).join('');
  return (hexPart + randParts).slice(0, 64);
}

/**
 * Safely copy text to clipboard with fallback
 */
export async function copyToClipboard(text) {
  if (!navigator.clipboard) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
    } catch {
      // ignore
    }
    document.body.removeChild(textArea);
    return true;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
