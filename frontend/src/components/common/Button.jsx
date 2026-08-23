import React from 'react';

export default function Button({
  children,
  type = 'button',
  variant = 'secondary', // 'primary', 'secondary', 'danger', 'danger-solid', 'success', 'success-solid', 'ghost'
  size = 'md',          // 'sm', 'md', 'lg'
  icon: Icon,
  disabled = false,
  loading = false,
  onClick,
  className = '',
  id,
  title,
  ...props
}) {
  const variantClass = `btn-${variant}`;
  const sizeClass = size !== 'md' ? `btn-${size}` : '';

  return (
    <button
      id={id}
      type={type}
      className={`btn ${variantClass} ${sizeClass} ${className}`.trim()}
      disabled={disabled || loading}
      onClick={onClick}
      title={title}
      {...props}
    >
      {loading ? (
        <span className="btn-spinner" aria-hidden="true">⌛</span>
      ) : Icon ? (
        <Icon size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
}
