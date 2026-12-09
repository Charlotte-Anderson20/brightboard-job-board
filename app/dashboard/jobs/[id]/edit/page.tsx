
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { JobForm } from '@/components/job-form';
import { DeleteJobButton } from '@/components/delete-job-button';

export default async function EditJob({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const s = await createClient();

  const {
    data: { user },
  } = await s.auth.getUser();

  if (!user) redirect('/login');

  // Check whether the user has completed organization onboarding.
  const { data: org, error: orgError } = await s
    .from('organizations')
    .select('id')
    .eq('owner_id', user.id)
    .maybeSingle();

  // Handle missing organization or query errors safely.
  if (orgError || !org) {
    redirect('/dashboard');
  }

  // Only retrieve jobs belonging to this organization.
  const { data: job, error: jobError } = await s
    .from('jobs')
    .select('*')
    .eq('id', id)
    .eq('organization_id', org.id)
    .maybeSingle();

  if (jobError || !job) {
    notFound();
  }

  return (
    <>
      <header className="nav">
        <div className="container">
          <Link href="/dashboard" className="brand">
            <span className="brand-mark">b.</span> brightboard
          </Link>
        </div>
      </header>

      <main className="container">
        <div className="page-head">
          <h1>Edit job listing</h1>
          <p>Keep your listing up to date.</p>
        </div>

        <JobForm organizationId={org.id} job={job} />

        <div style={{ marginTop: -50, marginBottom: 60 }}>
          <DeleteJobButton id={id} />
        </div>
      </main>
    </>
  );
}
