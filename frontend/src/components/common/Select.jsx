import React from 'react';

export default function Select({
  id,
  label,
  name,
  value,
  defaultValue,
  onChange,
  options = [],
  placeholder,
  helperText,
  error,
  required = false,
  disabled = false,
  className = '',
  ...props
}) {
  const selectId = id || `select-${name || Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={selectId} className="form-label">
          {label}
          {required && <span className="required-star" aria-hidden="true">*</span>}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        disabled={disabled}
        required={required}
        className={`form-select ${error ? 'is-invalid' : ''} ${className}`.trim()}
        aria-invalid={!!error}
        aria-describedby={error ? `${selectId}-error` : helperText ? `${selectId}-help` : undefined}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => {
          const val = typeof opt === 'object' ? opt.value : opt;
          const lbl = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>
      {error ? (
        <span id={`${selectId}-error`} className="form-error" role="alert">
          {error}
        </span>
      ) : helperText ? (
        <span id={`${selectId}-help`} className="form-helper">
          {helperText}
        </span>
      ) : null}
    </div>
  );
}
