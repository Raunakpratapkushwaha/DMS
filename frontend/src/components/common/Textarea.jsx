import React, { forwardRef } from 'react';

const Textarea = forwardRef(function Textarea(
  {
    id,
    label,
    name,
    value,
    defaultValue,
    onChange,
    placeholder,
    rows = 3,
    helperText,
    error,
    required = false,
    disabled = false,
    className = '',
    ...props
  },
  ref
) {
  const textareaId = id || `textarea-${name || Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={textareaId} className="form-label">
          {label}
          {required && <span className="required-star" aria-hidden="true">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        name={name}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        required={required}
        className={`form-textarea ${error ? 'is-invalid' : ''} ${className}`.trim()}
        aria-invalid={!!error}
        aria-describedby={error ? `${textareaId}-error` : helperText ? `${textareaId}-help` : undefined}
        {...props}
      />
      {error ? (
        <span id={`${textareaId}-error`} className="form-error" role="alert">
          {error}
        </span>
      ) : helperText ? (
        <span id={`${textareaId}-help`} className="form-helper">
          {helperText}
        </span>
      ) : null}
    </div>
  );
});

export default Textarea;
