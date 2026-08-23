import React from 'react';

export default function StatusBadge({ status, type = 'default', customLabel = null }) {
  if (!status) return null;

  const s = String(status).toUpperCase();
  let variant = 'neutral';
  let label = customLabel || status.replace(/_/g, ' ');

  // Mapping domain statuses to semantic restrained classes
  switch (s) {
    // Approved / Success / Ready / Match
    case 'APPROVED':
    case 'READY':
    case 'MATCH':
    case 'SUCCESS':
    case 'ACTIVE':
      variant = 'success';
      break;

    // Pending / Review / Investigation / Processing / Warning / Submitted
    case 'PROCESSING':
    case 'UNDER_REVIEW':
    case 'SUBMITTED':
    case 'INVESTIGATION':
    case 'WARNING':
    case 'RETRYING':
      variant = 'warning';
      break;

    // Rejected / Failed / Mismatch / Denied / Closed (danger / locked)
    case 'REJECTED':
    case 'PROCESSING_FAILED':
    case 'FAILED':
    case 'MISMATCH':
    case 'DENIED':
    case 'UNAUTHORIZED':
    case 'INACTIVE':
      variant = 'danger';
      break;

    // Created / Draft / Info
    case 'CREATED':
    case 'DRAFT':
    case 'INFO':
      variant = 'info';
      break;

    case 'CLOSED':
      variant = 'neutral';
      label = 'CLOSED (ARCHIVED)';
      break;

    default:
      variant = 'neutral';
      break;
  }

  return (
    <span className={`badge badge-${variant}`}>
      <span className="badge-dot" aria-hidden="true" />
      {label}
    </span>
  );
}
