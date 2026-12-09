'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const router = useRouter();
  const params = useSearchParams();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setBusy(true);
    setError('');

    try {
      const { error } = await createClient().auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
      } else {
  const rawNext = params.get('next');

  const safeNext =
    rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//')
      ? rawNext
      : '/dashboard';

  router.push(safeNext);
}
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <h1>Welcome back</h1>
      <p>Sign in to pick up where you left off.</p>

      {error && (
        <div
          className="form-message"
          style={{ background: '#fff0ef', color: '#a33' }}
        >
          {error}
        </div>
      )}

      <form onSubmit={submit}>
        <div className="field">
          <label>Email address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />
        </div>

        <div className="field">
          <label>Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
          />
        </div>

        <button type="submit" className="btn btn-primary full" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: 22 }}>
        New to Brightboard?{' '}
        <Link className="muted-link" href="/signup">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-wrap">
      <aside className="auth-art">
        <Link href="/" className="brand">
          <span className="brand-mark">b.</span> brightboard
        </Link>

        <div className="auth-quote">
          Your next chapter deserves a <span>great beginning.</span>
        </div>

        <div className="auth-note">
          A little more intention in every career move.
        </div>
      </aside>

      <main className="auth-form-wrap">
        <div className="auth-form">{children}</div>
      </main>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense
      fallback={
        <AuthShell>
          <p>Loading login page...</p>
        </AuthShell>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
