import React, { forwardRef } from 'react';

const Input = forwardRef(function Input(
  {
    id,
    label,
    name,
    type = 'text',
    value,
    defaultValue,
    onChange,
    placeholder,
    helperText,
    error,
    required = false,
    disabled = false,
    className = '',
    autoComplete,
    ...props
  },
  ref
) {
  const inputId = id || `input-${name || Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && <span className="required-star" aria-hidden="true">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        name={name}
        type={type}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        autoComplete={autoComplete}
        className={`form-control ${error ? 'is-invalid' : ''} ${className}`.trim()}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-help` : undefined}
        {...props}
      />
      {error ? (
        <span id={`${inputId}-error`} className="form-error" role="alert">
          {error}
        </span>
      ) : helperText ? (
        <span id={`${inputId}-help`} className="form-helper">
          {helperText}
        </span>
      ) : null}
    </div>
  );
});

export default Input;
