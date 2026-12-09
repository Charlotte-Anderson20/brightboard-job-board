'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function OrganizationSetup({ ownerId }: { ownerId: string }) {
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error } = await createClient()
      .from('organizations')
      .insert({
        owner_id: ownerId,
        name,
        website: website || null,
        description: description || null,
      });
    if (error) setError(error.message);
    else router.refresh();
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className="panel" style={{ maxWidth: 650 }}>
      <h2 style={{ font: '700 20px Manrope', marginTop: 0 }}>
        Set up your organization
      </h2>
      <p className="prose">
        Add a few details about your team before publishing your first role.
      </p>
      {error && (
        <div
          className="form-message"
          style={{ background: '#fff0ef', color: '#a33' }}
        >
          {error}
        </div>
      )}
      <div className="field">
        <label>Organization name</label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Northstar Studio"
        />
      </div>
      <div className="field">
        <label>Website (optional)</label>
        <input
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          placeholder="https://yourcompany.com"
        />
      </div>
      <div className="field">
        <label>About your team (optional)</label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What are you building?"
        />
      </div>
      <button className="btn btn-primary" disabled={busy}>
        {busy ? 'Saving…' : 'Save organization'}
      </button>
    </form>
  );
}
