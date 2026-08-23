import React, { useState } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Select from '../common/Select';
import Textarea from '../common/Textarea';
import Button from '../common/Button';
import { JURISDICTIONS } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { caseService } from '../../services/caseService';
import { isValidCaseNumber } from '../../utils/validators';
import { Plus, Shield } from 'lucide-react';

export default function CaseFormModal({ isOpen, onClose, onCaseCreated }) {
  const { currentUser, availableUsers } = useAuth();
  const { success, error: showError } = useNotification();

  const [formData, setFormData] = useState({
    case_number: '',
    title: '',
    jurisdiction: JURISDICTIONS[0],
    owning_officer_id: currentUser?.id || '',
    incident_date: new Date().toISOString().slice(0, 10),
    description: '',
    ipc_sections_raw: 'IPC 420, IPC 120B',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!isValidCaseNumber(formData.case_number)) {
      newErrors.case_number = 'Valid Case/FIR number is required (e.g. FIR-2026-DEL-0842).';
    }
    if (!formData.title.trim()) {
      newErrors.title = 'Case Title or Short Subject is required.';
    }
    if (!formData.jurisdiction) {
      newErrors.jurisdiction = 'Jurisdiction station is required.';
    }
    if (!formData.owning_officer_id) {
      newErrors.owning_officer_id = 'Owning investigating officer must be assigned.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      const owningOfficer = availableUsers.find((u) => u.id === formData.owning_officer_id) || currentUser;
      const ipcList = formData.ipc_sections_raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const created = await caseService.createCase({
        case_number: formData.case_number,
        title: formData.title,
        jurisdiction: formData.jurisdiction,
        owning_officer_id: owningOfficer.id,
        owning_officer_name: owningOfficer.name,
        owning_officer_badge: owningOfficer.badge,
        incident_date: formData.incident_date,
        description: formData.description,
        ipc_sections: ipcList,
      });

      success('Case Record Created', `Case ${created.case_number} registered in official registry.`);
      onCaseCreated(created);
      onClose();
    } catch (err) {
      showError('Registration Failed', err.message || 'Unable to register case.');
    } finally {
      setSubmitting(false);
    }
  };

  const footer = (
    <>
      <Button variant="secondary" onClick={onClose} disabled={submitting}>
        Cancel
      </Button>
      <Button variant="primary" onClick={handleSubmit} loading={submitting} icon={Plus}>
        Register Case Record
      </Button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Register New Case Record" footer={footer} size="large">
      <form onSubmit={handleSubmit}>
        <div className="gov-alert gov-alert-info">
          <Shield size={16} />
          <div>
            Case registration establishes an immutable evidence chain of custody. Ensure accurate FIR and jurisdiction references.
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Case / FIR Number"
            name="case_number"
            value={formData.case_number}
            onChange={handleChange}
            placeholder="e.g. FIR-2026-DEL-0842"
            required
            error={errors.case_number}
            helperText="Official police station or court registry reference."
          />

          <Input
            label="Incident Date"
            name="incident_date"
            type="date"
            value={formData.incident_date}
            onChange={handleChange}
            required
          />
        </div>

        <Input
          label="Case Subject / Caption"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="e.g. State vs. Harpreet Singh & Ors. (Connaught Place Financial Embezzlement)"
          required
          error={errors.title}
        />

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Police Jurisdiction / Station"
            name="jurisdiction"
            value={formData.jurisdiction}
            onChange={handleChange}
            options={JURISDICTIONS.map((j) => ({ value: j, label: j }))}
            required
            error={errors.jurisdiction}
          />

          <Select
            label="Owning Investigating Officer"
            name="owning_officer_id"
            value={formData.owning_officer_id}
            onChange={handleChange}
            options={availableUsers.map((u) => ({
              value: u.id,
              label: `${u.name} (${u.badge}) - ${u.department}`,
            }))}
            required
            error={errors.owning_officer_id}
          />
        </div>

        <Input
          label="Invoked IPC / Law Sections (Comma Separated)"
          name="ipc_sections_raw"
          value={formData.ipc_sections_raw}
          onChange={handleChange}
          placeholder="e.g. IPC 420, IPC 467, IPC 120B"
          helperText="Used for automated AI metadata cross-referencing and search indexation."
        />

        <Textarea
          label="Brief Case Description / Scope of Investigation"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Provide a concise background summary of the allegations, suspects, and primary evidence trail..."
          rows={3}
        />
      </form>
    </Modal>
  );
}
