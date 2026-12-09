'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function ApplyJobForm({ jobId }: { jobId: string }) {
  const [coverLetter, setCoverLetter] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const router = useRouter();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      router.push(`/login?next=${encodeURIComponent(`/jobs/${jobId}`)}`);
      return;
    }
    const { error: insertError } = await supabase.from('applications').insert({
      job_id: jobId,
      applicant_id: user.id,
      cover_letter: coverLetter.trim() || null,
    });
    setBusy(false);
    if (insertError) {
      setError(
        insertError.code === '23505'
          ? 'You have already applied for this role.'
          : insertError.message
      );
      return;
    }
    setSubmitted(true);
    router.refresh();
  }

  if (submitted)
    return (
      <div className="form-message">
        Your application has been submitted. You can track it in your dashboard.
      </div>
    );

  return (
    <form onSubmit={submit}>
      <div className="field">
        <label htmlFor="cover-letter">
          Cover letter <span style={{ color: '#89958d' }}>(optional)</span>
        </label>
        <textarea
          id="cover-letter"
          rows={6}
          maxLength={5000}
          value={coverLetter}
          onChange={(event) => setCoverLetter(event.target.value)}
          placeholder="Tell the team why you're interested in this role…"
          style={{
            width: '100%',
            padding: 12,
            border: '1px solid #e2e9e2',
            borderRadius: 10,
            font: 'inherit',
            resize: 'vertical',
          }}
        />
      </div>
      {error && (
        <div
          className="form-message"
          style={{ background: '#fff0ef', color: '#a33' }}
        >
          {error}
        </div>
      )}
      <button className="btn btn-primary full" type="submit" disabled={busy}>
        {busy ? 'Submitting…' : 'Submit application'}
      </button>
    </form>
  );
}
