import React from 'react';
import { AlertCircle, AlertTriangle, Info } from 'lucide-react';

export default function ErrorAlert({
  type = 'danger', // 'danger', 'warning', 'info'
  title,
  message,
  className = '',
}) {
  if (!message && !title) return null;

  let Icon = AlertCircle;
  if (type === 'warning') Icon = AlertTriangle;
  if (type === 'info') Icon = Info;

  return (
    <div className={`gov-alert gov-alert-${type} ${className}`.trim()} role="alert">
      <Icon size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
      <div style={{ flex: 1 }}>
        {title && <div className="font-semibold text-sm" style={{ marginBottom: '2px' }}>{title}</div>}
        <div>{message}</div>
      </div>
    </div>
  );
}
