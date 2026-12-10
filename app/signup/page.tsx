
'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function SignupForm() {
  const params = useSearchParams();
  const router = useRouter();

  const [role, setRole] = useState(
    params.get('role') === 'organization' ? 'organization' : 'candidate'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            full_name: name,
            role,
          },
        },
      });

      if (error) {
        setError(error.message);
        return;
      }

      if (data.session) {
        router.push(params.get('next') || '/dashboard');
        router.refresh();
      } else {
        setMessage(
          'Your account was created! Please check your email and confirm your account before signing in.'
        );
      }
    } catch {
      setError('Something went wrong. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <aside className="auth-art">
        <Link href="/" className="brand">
          <span className="brand-mark">b.</span> brightboard
        </Link>

        <div className="auth-quote">
          Find your people. Build something <span>meaningful.</span>
        </div>

        <div className="auth-note">
          Good things happen when the right people meet.
        </div>
      </aside>

      <main className="auth-form-wrap">
        <div className="auth-form">
          <h1>Create your account</h1>
          <p>Join a community built around better work.</p>

          {error && (
            <div
              className="form-message"
              role="alert"
              style={{ background: '#fff0ef', color: '#a33' }}
            >
              {error}
            </div>
          )}

          {message && (
            <div className="form-message" role="status">
              {message}
            </div>
          )}

          <form onSubmit={submit}>
            <div className="field">
              <label>I’m here as</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                disabled={loading}
              >
                <option value="candidate">Looking for a job</option>
                <option value="organization">Hiring for my organization</option>
              </select>
            </div>

            <div className="field">
              <label>Your name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                disabled={loading}
              />
            </div>

            <div className="field">
              <label>Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={loading}
              />
            </div>

            <div className="field">
              <label>Password</label>
              <input
                type="password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary full"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 22 }}>
            Already have an account?{' '}
            <Link className="muted-link" href="/login">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default function Signup() {
  return (
    <Suspense
      fallback={
        <div className="auth-wrap">
          <main className="auth-form-wrap">
            <div className="auth-form">
              <p>Loading signup page...</p>
            </div>
          </main>
        </div>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
