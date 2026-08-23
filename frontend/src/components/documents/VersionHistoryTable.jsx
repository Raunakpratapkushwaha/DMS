import React from 'react';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import HashDisplay from '../common/HashDisplay';
import Button from '../common/Button';
import { formatDateTime } from '../../utils/formatters';
import { GitCommit, Eye } from 'lucide-react';

export default function VersionHistoryTable({
  versions = [],
  selectedVersionId,
  onSelectVersion,
}) {
  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <GitCommit size={18} style={{ color: 'var(--primary)' }} />
          <span>Immutable Version History ({versions.length})</span>
        </div>
      }
      subtitle="Historical versions are immutable and permanently preserved with individual SHA-256 seals."
    >
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Version</th>
              <th>Approval Status</th>
              <th>SHA-256 Cryptographic Hash</th>
              <th>Created By</th>
              <th>Timestamp</th>
              <th>Change Summary</th>
              <th style={{ textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {versions.map((ver) => {
              const isSelected = selectedVersionId === ver.id;

              return (
                <tr key={ver.id} style={{ backgroundColor: isSelected ? '#f0f7ff' : undefined }}>
                  <td>
                    <span className="font-semibold" style={{ color: isSelected ? 'var(--primary)' : 'inherit' }}>
                      v{ver.version_number}
                    </span>
                    {isSelected && (
                      <span className="text-xs text-muted" style={{ marginLeft: '4px' }}>
                        (Active View)
                      </span>
                    )}
                  </td>
                  <td>
                    <StatusBadge status={ver.approval_status} />
                  </td>
                  <td>
                    <HashDisplay hash={ver.file_hash} />
                  </td>
                  <td>
                    <span className="font-medium text-xs">{ver.created_by_name}</span>
                  </td>
                  <td className="text-xs text-muted">
                    {formatDateTime(ver.created_at)}
                  </td>
                  <td style={{ maxWidth: '240px', fontSize: '0.75rem' }} title={ver.change_summary}>
                    {ver.change_summary || 'Initial record ingestion.'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <Button
                      variant={isSelected ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => onSelectVersion(ver.id)}
                      icon={Eye}
                    >
                      {isSelected ? 'Viewing' : 'Inspect'}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
