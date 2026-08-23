import React from 'react';
import { CASE_STATUS_ORDER, CASE_STATUS } from '../../constants';
import { Check, Lock, AlertCircle } from 'lucide-react';

export default function CaseLifecycleStepper({ currentStatus }) {
  const isClosed = currentStatus === CASE_STATUS.CLOSED;
  const isRejected = currentStatus === CASE_STATUS.REJECTED;

  const getStepStatus = (stepStatus) => {
    if (isClosed) return 'completed';
    if (isRejected && stepStatus === CASE_STATUS.UNDER_REVIEW) return 'danger';

    const currentIndex = CASE_STATUS_ORDER.indexOf(currentStatus);
    const stepIndex = CASE_STATUS_ORDER.indexOf(stepStatus);

    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="stepper-container" aria-label="Case lifecycle progress">
      {CASE_STATUS_ORDER.map((step, idx) => {
        const status = getStepStatus(step);
        const isLast = idx === CASE_STATUS_ORDER.length - 1;

        return (
          <React.Fragment key={step}>
            <div className={`step-item ${status}`}>
              <div className="step-circle">
                {status === 'completed' ? (
                  <Check size={13} />
                ) : step === CASE_STATUS.CLOSED && isClosed ? (
                  <Lock size={12} />
                ) : (
                  idx + 1
                )}
              </div>
              <span className="step-label">
                {step.replace(/_/g, ' ')}
              </span>
            </div>

            {!isLast && (
              <div
                className={`step-divider ${status === 'completed' ? 'completed' : ''}`}
                aria-hidden="true"
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
