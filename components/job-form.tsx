'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
export function JobForm({
  organizationId,
  job,
}: {
  organizationId: string | null;
  job?: any;
}) {
  const [title, setTitle] = useState(job?.title || '');
  const [location, setLocation] = useState(job?.location || '');
  const [type, setType] = useState(job?.employment_type || 'Full-time');
  const [salary, setSalary] = useState(job?.salary_range || '');
  const [description, setDescription] = useState(job?.description || '');
  const [remote, setRemote] = useState(job?.is_remote || false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!organizationId) {
      setError('Create an organization profile first.');
      return;
    }
    setBusy(true);
    const s = createClient();
    const payload = {
      title,
      location,
      employment_type: type,
      salary_range: salary || null,
      description,
      is_remote: remote,
      organization_id: organizationId,
      is_active: true,
    };
    const result = job
      ? await s.from('jobs').update(payload).eq('id', job.id)
      : await s.from('jobs').insert(payload);
    if (result.error) setError(result.error.message);
    else router.push('/dashboard');
    setBusy(false);
  }
  return (
    <form
      onSubmit={submit}
      className="panel"
      style={{ maxWidth: 760, marginBottom: 70 }}
    >
      {error && <div className="form-message">{error}</div>}
      <div className="field">
        <label>Job title</label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Product Designer"
        />
      </div>
      <div className="field">
        <label>Location</label>
        <input
          required
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Bangkok, Thailand"
        />
      </div>
      <div className="field">
        <label>Employment type</label>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {['Full-time', 'Part-time', 'Contract', 'Internship'].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>Salary range (optional)</label>
        <input
          value={salary}
          onChange={(e) => setSalary(e.target.value)}
          placeholder="e.g. ฿80,000–฿110,000 / month"
        />
      </div>
      <div className="field">
        <label>Job description</label>
        <textarea
          required
          rows={9}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Responsibilities, qualifications, benefits…"
        />
      </div>
      <label className="filter-option">
        <input
          type="checkbox"
          checked={remote}
          onChange={(e) => setRemote(e.target.checked)}
        />{' '}
        This role can be remote
      </label>
      <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving…' : job ? 'Save changes' : 'Publish job'}
        </button>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => router.back()}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
