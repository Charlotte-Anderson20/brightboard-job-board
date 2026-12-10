import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { QueryData } from '@supabase/supabase-js';

import { ApplicationStatusSelect } from '@/components/application-status-select';
import { createClient } from '@/lib/supabase/server';
import { SignOutButton } from '@/components/sign-out-button';
import { OrganizationSetup } from '@/components/organization-setup';

import type { JobRow } from '@/lib/types';

import './dashboard.css';

// ==========================================
// DATABASE TYPES
// ==========================================

type Job = Pick<
  JobRow,
  'id' | 'title' | 'location' | 'employment_type' | 'created_at'
>;

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

// ==========================================
// ORGANIZATION APPLICANTS QUERY
// ==========================================

function organizationApplicantsQuery(
  supabase: SupabaseClient,
  jobIds: string[]
) {
  return supabase
    .from('applications')
    .select(
      `
      *,
      profiles (
        full_name
      ),
      jobs (
        id,
        title
      )
    `
    )
    .in('job_id', jobIds)
    .order('created_at', { ascending: false });
}

type OrganizationApplicant = QueryData<
  ReturnType<typeof organizationApplicantsQuery>
>[number];

// ==========================================
// CANDIDATE APPLICATIONS QUERY
// ==========================================

function candidateApplicationsQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from('applications')
    .select(
      `
      id,
      status,
      created_at,
      cover_letter,
      jobs (
        id,
        title,
        location,
        employment_type,
        organizations (
          name
        )
      )
    `
    )
    .eq('applicant_id', userId)
    .order('created_at', { ascending: false });
}

type CandidateApplication = QueryData<
  ReturnType<typeof candidateApplicationsQuery>
>[number];

// ==========================================
// DASHBOARD
// ==========================================

export default async function Dashboard() {
  const supabase = await createClient();

  // ========================================
  // AUTHENTICATED USER
  // ========================================

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // ========================================
  // USER PROFILE
  // ========================================

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profileError) {
    console.error('Error fetching profile:', profileError.message);
  }

  const isOrg = profile?.role === 'organization';

  // ========================================
  // DASHBOARD DATA
  // ========================================

  let jobs: Job[] = [];

  let applicantApplications: OrganizationApplicant[] = [];

  let candidateApplications: CandidateApplication[] = [];

  let organization: {
    id: string;
    name: string;
  } | null = null;

  // ========================================
  // ORGANIZATION DASHBOARD
  // ========================================

  if (isOrg) {
    // Get organization
    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .select('id, name')
      .eq('owner_id', user.id)
      .maybeSingle();

    if (orgError) {
      console.error('Error fetching organization:', orgError.message);
    }

    organization = org;

    if (org) {
      // Get organization's jobs
      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select('*')
        .eq('organization_id', org.id)
        .order('created_at', { ascending: false });

      if (jobError) {
        console.error('Error fetching jobs:', jobError.message);
      }

      jobs = jobData ?? [];

      // Get applications submitted to organization's jobs
      if (jobs.length > 0) {
        const jobIds = jobs.map((job) => job.id);

        const applicantQuery = organizationApplicantsQuery(supabase, jobIds);

        const { data: applicantData, error } = await applicantQuery;

        if (error) {
          console.error('Error fetching applicants:', error.message);
        }

        applicantApplications = applicantData ?? [];
      }
    }
  }

  // ========================================
  // JOB SEEKER DASHBOARD
  // ========================================
  else {
    const applicationsQuery = candidateApplicationsQuery(supabase, user.id);

    const { data, error } = await applicationsQuery;

    if (error) {
      console.error('Error fetching applications:', error.message);
    }

    candidateApplications = data ?? [];
  }

  // ========================================
  // DASHBOARD UI
  // ========================================

  return (
    <div className="dashboard-page">
      {/* NAVIGATION */}

      <header className="dashboard-nav">
        <div className="dashboard-container nav-inner">
          <Link href="/" className="dashboard-brand">
            <span className="brand-mark">b.</span>
            <span>brightboard</span>
          </Link>

          <div className="nav-actions">
            <span className="user-name">
              {profile?.full_name || user.email}
            </span>

            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="dashboard-container dashboard-content">
        {/* PAGE HEADER */}

        <section className="page-heading">
          <div>
            <span className="eyebrow">WORKSPACE</span>

            <h1>Your dashboard</h1>

            <p>
              {isOrg
                ? 'Manage your open roles and meet your next great teammate.'
                : 'Keep track of the opportunities you have applied for.'}
            </p>
          </div>
        </section>

        {/* ==================================
            ORGANIZATION DASHBOARD
        ================================== */}

        {isOrg ? (
          !organization ? (
            <OrganizationSetup ownerId={user.id} />
          ) : (
            <>
              {/* JOB LISTINGS */}

              <section className="dashboard-section">
                <div className="section-heading">
                  <div>
                    <h2>Your job listings</h2>

                    <p>Manage the opportunities your organization offers.</p>
                  </div>

                  <Link href="/dashboard/jobs/new" className="btn btn-primary">
                    + Post a job
                  </Link>
                </div>

                <div className="job-list">
                  {jobs.length > 0 ? (
                    jobs.map((job) => (
                      <article className="job-card" key={job.id}>
                        <div className="job-main">
                          <h3>{job.title}</h3>

                          <p className="company">
                            {job.location} · {job.employment_type}
                          </p>
                        </div>

                        <div className="dashboard-actions">
                          <Link
                            href={`/dashboard/jobs/${job.id}/edit`}
                            className="btn btn-soft btn-small"
                          >
                            Edit listing
                          </Link>
                        </div>
                      </article>
                    ))
                  ) : (
                    <div className="empty">
                      <div className="empty-icon">✦</div>

                      <h3>Your first listing starts here</h3>

                      <p>Post a role and invite great people to apply.</p>

                      <Link
                        href="/dashboard/jobs/new"
                        className="btn btn-primary"
                      >
                        Create your first job
                      </Link>
                    </div>
                  )}
                </div>
              </section>

              {/* APPLICANTS */}

              <section className="dashboard-section">
                <div className="section-heading">
                  <div>
                    <h2>Job applicants</h2>

                    <p>Review applications submitted to your job listings.</p>
                  </div>

                  <span className="count-badge">
                    {applicantApplications.length} applicants
                  </span>
                </div>

                {applicantApplications.length > 0 ? (
                  <div className="job-list">
                    {applicantApplications.map((application) => (
                      <article className="applicant-card" key={application.id}>
                        {/* APPLICANT INFORMATION */}

                        <div className="applicant-header">
                          <div className="job-main">
                            <h3>
                              {application.profiles?.full_name || 'Applicant'}
                            </h3>

                            <p className="company">
                              Applied for:{' '}
                              {application.jobs?.title || 'Job listing'}
                            </p>

                            <div className="job-tags">
                              <span className="tag">
                                Applied{' '}
                                {new Date(
                                  application.created_at
                                ).toLocaleDateString()}
                              </span>

                              <ApplicationStatusSelect
                                applicationId={application.id}
                                initialStatus={application.status}
                              />
                            </div>
                          </div>
                        </div>

                        {/* COVER LETTER */}

                        <div className="cover-letter">
                          <h4>Cover letter</h4>

                          <p>
                            {application.cover_letter?.trim() ||
                              'No cover letter was provided.'}
                          </p>
                        </div>

                        {/* APPLICANT ACTIONS */}

                        <div className="applicant-actions">
                          {application.jobs?.id && (
                            <Link
                              href={`/dashboard/jobs/${application.jobs.id}/edit`}
                              className="btn btn-soft btn-small"
                            >
                              View job
                            </Link>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="empty">
                    <div className="empty-icon">✉</div>

                    <h3>No applicants yet</h3>

                    <p>
                      When candidates apply for your jobs, their applications
                      and cover letters will appear here.
                    </p>
                  </div>
                )}
              </section>
            </>
          )
        ) : (
          /* ==================================
              JOB SEEKER DASHBOARD
          ================================== */

          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h2>My applications</h2>

                <p>Track the progress of your job applications.</p>
              </div>

              <Link href="/" className="btn btn-primary">
                Find jobs
              </Link>
            </div>

            {candidateApplications.length > 0 ? (
              <div className="job-list">
                {candidateApplications.map((application) => {
                  // Get the related job
                  const job = application.jobs?.[0] ?? null;

                  // Get the related organization
                  const organization = job?.organizations?.[0] ?? null;

                  return (
                    <article className="job-card" key={application.id}>
                      <div className="job-main">
                        <h3>{job?.title || 'Job listing'}</h3>

                        <p className="company">
                          {organization?.name || 'Organization'}

                          {job?.location ? ` · ${job.location}` : ''}
                        </p>

                        <div className="job-tags">
                          {job?.employment_type && (
                            <span className="tag">{job.employment_type}</span>
                          )}

                          <span className="tag">
                            Applied{' '}
                            {new Date(
                              application.created_at
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="job-side dashboard-job-side">
                        <span className="tag status-tag">
                          {application.status}
                        </span>

                        {job?.id && (
                          <Link
                            href={`/jobs/${job.id}`}
                            className="btn btn-soft btn-small"
                          >
                            View job
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="empty">
                <div className="empty-icon">✦</div>

                <h3>No applications yet</h3>

                <p>
                  You haven't applied to any jobs. Explore open roles and submit
                  your first application.
                </p>

                <Link href="/" className="btn btn-primary">
                  Explore jobs
                </Link>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
