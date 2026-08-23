import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { truncateHash, copyToClipboard } from '../../utils/formatters';

export default function HashDisplay({ hash, full = false, label = 'SHA-256' }) {
  const [copied, setCopied] = useState(false);

  if (!hash) return <span className="text-muted font-mono">Not Available</span>;

  const handleCopy = async (e) => {
    e.stopPropagation();
    const success = await copyToClipboard(hash);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <span className="hash-display" title={`Cryptographic Hash (${label}): ${hash}`}>
      <span className="font-semibold text-xs" style={{ color: 'var(--text-tertiary)' }}>
        {label}:
      </span>
      <span>{full ? hash : truncateHash(hash, 8, 8)}</span>
      <button
        type="button"
        className="hash-copy-btn"
        onClick={handleCopy}
        aria-label="Copy full cryptographic SHA-256 hash"
        title="Copy complete SHA-256 hash to clipboard"
      >
        {copied ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
      </button>
    </span>
  );
}
