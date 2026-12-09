
import { redirect } from 'next/navigation';
import Link from 'next/link';

import { createClient } from '@/lib/supabase/server';
import { JobForm } from '@/components/job-form';

export default async function NewJob() {
  // Initialize Supabase client.
  const supabase = await createClient();

  // Check authenticated user.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Check user role.
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  // Only organizations can post jobs.
  if (profile?.role !== 'organization') {
    redirect('/dashboard');
  }

  // Get organization owned by current user.
  const { data: organization } = await supabase
    .from('organizations')
    .select('id')
    .eq('owner_id', user.id)
    .maybeSingle();

  // Redirect if organization onboarding is incomplete.
  if (!organization) {
    redirect('/dashboard');
  }

  // Render page.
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
          <h1>Post a new role</h1>
          <p>
            Tell great candidates what makes this opportunity special.
          </p>
        </div>

        <JobForm organizationId={organization.id} />
      </main>
    </>
  );
}
