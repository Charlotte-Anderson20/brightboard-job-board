
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function DeleteJobButton({ id }: { id: string }) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Delete this job listing? This cannot be undone.')) {
      return;
    }

    setErrorMessage('');
    setIsDeleting(true);

    try {
      const { error } = await createClient()
        .from('jobs')
        .delete()
        .eq('id', id);

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setErrorMessage(
        'Something went wrong while deleting the job. Please try again.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <button
        className="btn btn-outline"
        style={{ color: '#a34' }}
        onClick={handleDelete}
        disabled={isDeleting}
        type="button"
      >
        {isDeleting ? 'Deleting...' : 'Delete listing'}
      </button>

      {errorMessage && (
        <p
          role="alert"
          style={{
            color: '#a34',
            fontSize: 13,
            marginTop: 10,
          }}
        >
          Failed to delete job: {errorMessage}
        </p>
      )}
    </div>
  );
}
