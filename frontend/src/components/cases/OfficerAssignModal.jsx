import React, { useState } from 'react';
import Modal from '../common/Modal';
import Select from '../common/Select';
import Button from '../common/Button';
import { ASSIGNMENT_TYPES } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { caseService } from '../../services/caseService';
import { UserCheck } from 'lucide-react';

export default function OfficerAssignModal({
  isOpen,
  onClose,
  caseId,
  currentAssignments = [],
  onOfficerAssigned,
}) {
  const { availableUsers } = useAuth();
  const { success, error: showError } = useNotification();

  const assignedUserIds = currentAssignments.map((a) => a.user_id);
  const unassignedOfficers = availableUsers.filter((u) => !assignedUserIds.includes(u.id));

  const [selectedUserId, setSelectedUserId] = useState(unassignedOfficers[0]?.id || '');
  const [assignmentType, setAssignmentType] = useState(ASSIGNMENT_TYPES.INVESTIGATOR);
  const [submitting, setSubmitting] = useState(false);

  const handleAssign = async () => {
    if (!selectedUserId) {
      showError('Selection Required', 'Please select an officer to assign.');
      return;
    }

    const officer = availableUsers.find((u) => u.id === selectedUserId);
    if (!officer) return;

    setSubmitting(true);
    try {
      const updatedCase = await caseService.assignOfficer(caseId, {
        user_id: officer.id,
        name: officer.name,
        badge: officer.badge,
        role: officer.role,
        assignment_type: assignmentType,
      });

      success('Officer Assigned', `${officer.name} assigned as ${assignmentType}.`);
      onOfficerAssigned(updatedCase);
      onClose();
    } catch (err) {
      showError('Assignment Failed', err.message || 'Unable to assign officer.');
    } finally {
      setSubmitting(false);
    }
  };

  const footer = (
    <>
      <Button variant="secondary" onClick={onClose} disabled={submitting}>
        Cancel
      </Button>
      <Button
        variant="primary"
        onClick={handleAssign}
        loading={submitting}
        disabled={unassignedOfficers.length === 0}
        icon={UserCheck}
      >
        Confirm Assignment
      </Button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assign Officer to Case" footer={footer} size="md">
      {unassignedOfficers.length === 0 ? (
        <div className="text-muted text-sm" style={{ padding: '1rem 0' }}>
          All active personnel in the system are already assigned to this case.
        </div>
      ) : (
        <div>
          <Select
            label="Select Officer"
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            options={unassignedOfficers.map((u) => ({
              value: u.id,
              label: `${u.name} (${u.badge}) - ${u.department}`,
            }))}
            required
            helperText="Officer will receive case access and audit logging credentials."
          />

          <Select
            label="Assignment Role / Mandate"
            value={assignmentType}
            onChange={(e) => setAssignmentType(e.target.value)}
            options={Object.values(ASSIGNMENT_TYPES).map((t) => ({ value: t, label: t }))}
            required
          />
        </div>
      )}
    </Modal>
  );
}
