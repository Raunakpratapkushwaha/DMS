import React from 'react';

/**
 * Card — Structured content container.
 *
 * Props:
 *   title       — string | ReactNode  — Card header title
 *   subtitle    — string              — Muted sub-text below title
 *   actions     — ReactNode           — Buttons/controls rendered in the header right slot
 *   footer      — ReactNode           — Footer content
 *   children    — ReactNode           — Card body content
 *   className   — string              — Additional class on the root element
 *   noPadding   — boolean             — Removes body padding (useful for full-bleed tables)
 *   bodyStyle   — CSSProperties       — Inline overrides on the body wrapper
 */
export default function Card({
  title,
  subtitle,
  actions,
  children,
  footer,
  className = '',
  noPadding = false,
  bodyStyle,
}) {
  const hasHeader = title || actions;

  return (
    <div className={`card ${className}`.trim()}>
      {hasHeader && (
        <div className="card-header">
          <div style={{ minWidth: 0, flex: 1 }}>
            {title && (
              typeof title === 'string'
                ? <h3 className="card-title">{title}</h3>
                : <div className="card-title">{title}</div>
            )}
            {subtitle && (
              <p
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                  marginTop: '2px',
                  marginBottom: 0,
                  lineHeight: 1.4,
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
          {actions && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
              {actions}
            </div>
          )}
        </div>
      )}

      <div
        className="card-body"
        style={noPadding ? { padding: 0, ...bodyStyle } : bodyStyle}
      >
        {children}
      </div>

      {footer && <div className="card-footer">{footer}</div>}
    </div>
  );
}
