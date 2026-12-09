
'use client';

import { useState, useTransition } from 'react';
import { updateApplicationStatus } from '@/app/dashboard/actions';

const statuses = [
  'submitted',
  'reviewing',
  'shortlisted',
  'rejected',
  'accepted',
] as const;

type Props = {
  applicationId: string;
  initialStatus: string;
};

export function ApplicationStatusSelect({
  applicationId,
  initialStatus,
}: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  function handleChange(newStatus: string) {
    const previousStatus = status;

    setStatus(newStatus);
    setError('');

    startTransition(async () => {
      const result = await updateApplicationStatus(
        applicationId,
        newStatus
      );

      if (!result.success) {
        setStatus(previousStatus);
        setError(result.error || 'Update failed.');
      }
    });
  }

  return (
    <div className="application-status-control">
      <label htmlFor={`status-${applicationId}`}>
        Application status
      </label>

      <select
        id={`status-${applicationId}`}
        value={status}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.value)}
        className={`status-select status-${status}`}
      >
        {statuses.map((item) => (
          <option key={item} value={item}>
            {item.charAt(0).toUpperCase() + item.slice(1)}
          </option>
        ))}
      </select>

      {isPending && (
        <span className="status-feedback">Saving...</span>
      )}

      {error && (
        <span className="status-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
