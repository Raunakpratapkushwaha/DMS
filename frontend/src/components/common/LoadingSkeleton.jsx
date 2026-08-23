import React from 'react';

export default function LoadingSkeleton({ rows = 4 }) {
  return (
    <div className="card" style={{ padding: '1rem' }} aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          style={{
            height: '24px',
            backgroundColor: 'var(--bg-muted)',
            borderRadius: 'var(--radius-xs)',
            marginBottom: i < rows - 1 ? '0.75rem' : '0',
            opacity: 0.6,
          }}
        />
      ))}
    </div>
  );
}
