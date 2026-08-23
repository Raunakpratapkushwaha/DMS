import React from 'react';

export default function Card({
  title,
  subtitle,
  actions,
  children,
  footer,
  className = '',
  bodyStyle,
}) {
  return (
    <div className={`card ${className}`.trim()}>
      {(title || actions) && (
        <div className="card-header">
          <div>
            <h3 className="card-title">{title}</h3>
            {subtitle && <p className="text-muted text-xs" style={{ marginTop: '2px', marginBottom: 0 }}>{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="card-body" style={bodyStyle}>
        {children}
      </div>
      {footer && <div className="card-footer">{footer}</div>}
    </div>
  );
}
