import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import EmptyState from './EmptyState';
import LoadingSkeleton from './LoadingSkeleton';

export default function DataTable({
  columns = [],
  data = [],
  keyField = 'id',
  loading = false,
  emptyMessage = 'No records found matching current criteria.',
  emptyTitle = 'No Records',
  sortColumn,
  sortDirection,
  onSort,
}) {
  if (loading) {
    return <LoadingSkeleton rows={5} />;
  }

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />;
  }

  return (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => {
              const isSorted = sortColumn === col.key;
              const isSortable = col.sortable && onSort;

              return (
                <th
                  key={col.key}
                  className={isSortable ? 'sortable' : ''}
                  onClick={isSortable ? () => onSort(col.key) : undefined}
                  style={col.style}
                >
                  <div className="flex items-center gap-1">
                    <span>{col.header}</span>
                    {isSortable && (
                      <span className="text-muted" style={{ display: 'inline-flex' }}>
                        {isSorted ? (
                          sortDirection === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                        ) : (
                          <ArrowUpDown size={12} />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => {
            const rowKey = row[keyField] || index;
            return (
              <tr key={rowKey}>
                {columns.map((col) => (
                  <td key={`${rowKey}-${col.key}`} style={col.cellStyle}>
                    {col.render ? col.render(row, index) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
