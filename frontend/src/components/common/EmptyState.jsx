import React from 'react';
import { FileQuestion } from 'lucide-react';

export default function EmptyState({
  title = 'No Records Found',
  message = 'There are no items to display in this view.',
  icon: Icon = FileQuestion,
  action,
}) {
  return (
    <div className="card">
      <div className="empty-state-box">
        <Icon size={36} className="empty-state-icon" />
        <h4 className="empty-state-title">{title}</h4>
        <p className="empty-state-desc">{message}</p>
        {action && <div style={{ marginTop: '0.75rem' }}>{action}</div>}
      </div>
    </div>
  );
}
