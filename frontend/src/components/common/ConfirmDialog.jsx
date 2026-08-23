import React from 'react';
import Modal from './Modal';
import Button from './Button';
import { AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Security Action',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger', // 'danger', 'primary', 'success'
  loading = false,
  iconType = 'warning', // 'warning', 'danger', 'success'
}) {
  let Icon = AlertTriangle;
  if (iconType === 'danger') Icon = ShieldAlert;
  if (iconType === 'success') Icon = CheckCircle2;

  const footer = (
    <>
      <Button variant="secondary" onClick={onClose} disabled={loading}>
        {cancelText}
      </Button>
      <Button
        variant={variant === 'danger' ? 'danger-solid' : variant === 'success' ? 'success-solid' : 'primary'}
        onClick={onConfirm}
        loading={loading}
      >
        {confirmText}
      </Button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} footer={footer} size="small">
      <div className="flex gap-3 items-start" style={{ padding: '0.5rem 0' }}>
        <div style={{ color: variant === 'danger' ? '#dc2626' : variant === 'success' ? '#16a34a' : 'var(--primary)', flexShrink: 0 }}>
          <Icon size={24} />
        </div>
        <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
          {message}
        </div>
      </div>
    </Modal>
  );
}
