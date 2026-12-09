import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ApplyJobForm } from '@/components/apply-job-form';

export default async function JobDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: job } = await supabase
    .from('jobs')
    .select('*, organizations(name, website, description)')
    .eq('id', id)
    .eq('is_active', true)
    .single();
  if (!job) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  let role: string | null = null;
  let hasApplied = false;
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();
    role = profile?.role ?? null;
    if (role === 'candidate') {
      const { data: existing } = await supabase
        .from('applications')
        .select('id')
        .eq('job_id', id)
        .eq('applicant_id', user.id)
        .maybeSingle();
      hasApplied = !!existing;
    }
  }

  return (
    <>
      <header className="nav">
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Link href="/" className="brand">
            <span className="brand-mark">b.</span> brightboard
          </Link>
          <div className="navactions">
            {user ? (
              <Link href="/dashboard" className="btn btn-outline btn-small">
                My dashboard
              </Link>
            ) : (
              <Link
                href={`/login?next=${encodeURIComponent(`/jobs/${id}`)}`}
                className="btn btn-outline btn-small"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="container">
        <div className="page-head">
          <Link href="/" style={{ fontSize: 13, color: '#6f8175' }}>
            ← Back to jobs
          </Link>
        </div>
        <div className="detail-grid">
          <article className="panel">
            <div className="detail-title">
              <div className="company-logo">
                {job.organizations?.name?.slice(0, 1) || 'B'}
              </div>
              <div>
                <h1>{job.title}</h1>
                <div className="company">
                  {job.organizations?.name || 'Brightboard organization'} ·{' '}
                  {job.location}
                </div>
              </div>
            </div>
            <div className="job-tags" style={{ marginTop: 20 }}>
              <span className="tag">{job.employment_type}</span>
              {job.is_remote && <span className="tag">Remote friendly</span>}
              <span className="tag">
                {job.salary_range || 'Competitive salary'}
              </span>
            </div>
            <div
              className="prose"
              style={{ marginTop: 30, whiteSpace: 'pre-wrap' }}
            >
              {job.description}
            </div>
          </article>
          <aside className="panel" style={{ height: 'max-content' }}>
            <h3 style={{ font: '700 17px Manrope', marginTop: 0 }}>
              Apply for this role
            </h3>
            <p className="prose">
              A chance to do meaningful work with{' '}
              {job.organizations?.name || 'a growing team'}.
            </p>
            <div className="field">
              <label>Location</label>
              <div>{job.location}</div>
            </div>
            <div className="field">
              <label>Compensation</label>
              <div>{job.salary_range || 'Not specified'}</div>
            </div>
            {hasApplied ? (
              <div className="form-message">
                You've already applied for this role. You can track your
                application in your dashboard.
              </div>
            ) : !user ? (
              <>
                <Link
                  href={`/login?next=${encodeURIComponent(`/jobs/${id}`)}`}
                  className="btn btn-primary full"
                >
                  Sign in to apply
                </Link>
                <p style={{ fontSize: 12, color: '#8a958d', marginTop: 10 }}>
                  New to Brightboard?{' '}
                  <Link
                    href={`/signup?next=${encodeURIComponent(`/jobs/${id}`)}`}
                    className="muted-link"
                  >
                    Create a candidate account
                  </Link>
                  .
                </p>
              </>
            ) : role !== 'candidate' ? (
              <div className="form-message">
                This account is set up for hiring teams. Sign in with a
                candidate account to apply.
              </div>
            ) : (
              <ApplyJobForm jobId={id} />
            )}
          </aside>
        </div>
      </main>
    </>
  );
}
