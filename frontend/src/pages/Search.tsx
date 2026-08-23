import { useState, type KeyboardEvent } from 'react';
import { searchService } from '../services/searchService';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/common/StatusBadge';
import { Link } from 'react-router-dom';
import { Search, FileText, AlertCircle, X } from 'lucide-react';
import { formatDate } from '../utils/formatters';

export default function SearchPage() {
  const { currentUser } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const doSearch = async (q: string) => {
    if (!q || q.trim().length < 3) return;
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const data = await searchService.searchDocuments(q, currentUser);
      setResults(data);
    } catch (err) {
      setError('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') doSearch(query);
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setSearched(false);
    setError('');
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Full-Text Document Search</h1>
          <p className="page-description">
            Query OCR-extracted content, FIR numbers, suspect names, IPC sections, and statutory legal codes across all sealed vault records.
          </p>
        </div>
      </div>

      {/* Search Box */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-lg)',
          padding: '20px 24px',
          marginBottom: '24px',
          boxShadow: '0 0 24px rgba(59,130,246,0.06)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="search-wrapper flex-1">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="form-control"
              placeholder="Search by document title, FIR number, IPC section, or OCR text content..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{ paddingLeft: '36px', fontSize: '14px', height: '42px' }}
              autoFocus
            />
          </div>
          {query && (
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={clearSearch}
              title="Clear search"
            >
              <X size={16} />
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => doSearch(query)}
            disabled={query.trim().length < 3 || loading}
            style={{ height: '42px', minWidth: '100px' }}
          >
            {loading ? (
              <>
                <span className="btn-loading" />
                Searching
              </>
            ) : (
              <>
                <Search size={15} />
                Search
              </>
            )}
          </button>
        </div>
        <div style={{ marginTop: '8px', fontSize: '11px', color: 'var(--text-muted)' }}>
          Minimum 3 characters required • Search spans titles, OCR text, document types, case numbers
        </div>
      </div>

      {/* Results */}
      {error && (
        <div className="gov-alert gov-alert-danger" style={{ marginBottom: '16px' }}>
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {!searched && !loading && (
        <div className="empty-state" style={{ marginTop: '48px' }}>
          <div style={{ opacity: 0.15 }}>
            <Search size={64} />
          </div>
          <div className="empty-state-title">Begin Your Search</div>
          <div className="empty-state-desc">
            Enter keywords above to search across all sealed vault documents, including OCR-extracted content from PDF uploads.
          </div>
        </div>
      )}

      {searched && !loading && results.length === 0 && (
        <div className="empty-state">
          <FileText size={40} style={{ opacity: 0.2 }} />
          <div className="empty-state-title">No Documents Found</div>
          <div className="empty-state-desc">
            No documents matched your query "{query}". Try different keywords or check spelling.
          </div>
        </div>
      )}

      {results.length > 0 && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              Search Results
              <span
                style={{
                  marginLeft: '8px',
                  fontSize: '11px',
                  fontWeight: 500,
                  color: 'var(--text-muted)',
                }}
              >
                {results.length} document{results.length !== 1 ? 's' : ''} found
              </span>
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              Query: <span style={{ color: 'var(--primary-light)', fontWeight: 600 }}>"{query}"</span>
            </span>
          </div>

          <div>
            {results.map((doc, i) => (
              <div
                key={doc.id}
                style={{
                  padding: '16px 20px',
                  borderBottom: i < results.length - 1 ? '1px solid var(--border)' : 'none',
                  transition: 'background var(--transition-fast)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <div className="flex items-start gap-12" style={{ gap: '12px' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '2px',
                    }}
                  >
                    <FileText size={16} style={{ color: 'var(--primary-light)' }} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="flex items-center gap-2" style={{ gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                      <Link
                        to={`/cases/${doc.case_id}`}
                        className="cell-primary-link"
                        style={{ fontSize: '13.5px' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {doc.title}
                      </Link>
                      <StatusBadge status={doc.processing_status || doc.status} />
                      <StatusBadge status={doc.approval_status} />
                    </div>

                    <div className="flex items-center" style={{ gap: '12px', marginBottom: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        Type:{' '}
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                          {doc.document_type?.replace(/_/g, ' ')}
                        </span>
                      </span>
                      <span style={{ color: 'var(--border)', fontSize: '11px' }}>•</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        Case: {doc.case_number}
                      </span>
                      <span style={{ color: 'var(--border)', fontSize: '11px' }}>•</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {formatDate(doc.created_at)}
                      </span>
                    </div>

                    {doc.versions?.[0]?.raw_ocr_text && (
                      <div
                        style={{
                          fontSize: '11.5px',
                          color: 'var(--text-muted)',
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-xs)',
                          padding: '6px 10px',
                          marginTop: '6px',
                          maxHeight: '56px',
                          overflow: 'hidden',
                          lineHeight: '1.6',
                          fontFamily: 'JetBrains Mono, monospace',
                        }}
                      >
                        {doc.versions[0].raw_ocr_text.slice(0, 240)}...
                      </div>
                    )}
                  </div>

                  <Link to={`/cases/${doc.case_id}`} className="btn btn-ghost btn-sm" style={{ flexShrink: 0 }}>
                    View Case
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
