import React from 'react';
import { Search, X } from 'lucide-react';

export default function SearchInput({
  value,
  onChange,
  placeholder = 'Search by keyword, case number, or title...',
  className = '',
  onClear,
}) {
  return (
    <div className={`search-input-wrapper ${className}`.trim()}>
      <Search size={15} className="search-input-icon" />
      <input
        type="text"
        className="form-control"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          className="btn btn-ghost btn-icon"
          style={{ position: 'absolute', right: '0.25rem', padding: '4px' }}
          aria-label="Clear search"
        >
          <X size={13} />
        </button>
      )}
    </div>
  );
}
