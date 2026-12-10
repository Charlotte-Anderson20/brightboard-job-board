
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { ApplicationStatusSelect } from '@/components/application-status-select';

import { createClient } from '@/lib/supabase/server';
import { SignOutButton } from '@/components/sign-out-button';
import { OrganizationSetup } from '@/components/organization-setup';

import './dashboard.css';


type Job = {
  id: string;
  title: string;
  location: string;
  employment_type: string;
  created_at: string;
};

type Organization = {
  name?: string;
};

type JobDetails = {
  id: string;
  title: string;
  location?: string;
  employment_type?: string;
  organizations?: Organization | null;
};

type ProfileDetails = {
  full_name?: string | null;
};

type Application = {
  id: string;
  status: string;
  created_at: string;
  cover_letter?: string | null;
  profiles?: ProfileDetails | null;
  jobs?: JobDetails | null;
};

// Supabase relationships may be returned as objects or arrays.
type Relationship<T> = T | T[] | null;

type ApplicationQueryRow = {
  id: string;
  status: string;
  created_at: string;
  cover_letter?: string | null;
  profiles?: Relationship<ProfileDetails>;
  jobs?: Relationship<JobDetails>;
};

// Normalize Supabase relationship results without using any.
function normalizeApplications(
  data: ApplicationQueryRow[]
): Application[] {
  return data.map((application) => {
    const job = Array.isArray(application.jobs)
      ? application.jobs[0] ?? null
      : application.jobs ?? null;

    const organization = Array.isArray(job?.organizations)
      ? job.organizations[0] ?? null
      : job?.organizations ?? null;

    const profile = Array.isArray(application.profiles)
      ? application.profiles[0] ?? null
      : application.profiles ?? null;

    return {
      id: application.id,
      status: application.status,
      created_at: application.created_at,
      cover_letter: application.cover_letter,
      profiles: profile,
      jobs: job
        ? {
            ...job,
            organizations: organization,
          }
        : null,
    };
  });
}


export default async function Dashboard() {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Get user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const isOrg = profile?.role === 'organization';

  let jobs: Job[] = [];
  let applications: Application[] = [];

  let organization: {
    id: string;
    name: string;
  } | null = null;

  // ========================================
  // ORGANIZATION DASHBOARD
  // ========================================

  if (isOrg) {
    const { data: org } = await supabase
      .from('organizations')
      .select('id, name')
      .eq('owner_id', user.id)
      .maybeSingle();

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

      jobs = (jobData || []) as Job[];

      // Get applications submitted to organization's jobs
      if (jobs.length > 0) {
        const jobIds = jobs.map((job) => job.id);

        const { data: applicantData, error } = await supabase
          .from('applications')
          .select(`
            *,
            profiles (
              full_name
            ),
            jobs (
              id,
              title
            )
          `)
          .in('job_id', jobIds)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching applicants:', error.message);
        }

        applications = normalizeApplications(
  (applicantData ?? []) as ApplicationQueryRow[]
);
      }
    }
  }

  // ========================================
  // JOB SEEKER DASHBOARD
  // ========================================

  else {
    const { data, error } = await supabase
      .from('applications')
      .select(`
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
      `)
      .eq('applicant_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching applications:', error.message);
    }

    applications = normalizeApplications(
  (data ?? []) as ApplicationQueryRow[]
);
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
                    <p>
                      Manage the opportunities your organization offers.
                    </p>
                  </div>

                  <Link
                    href="/dashboard/jobs/new"
                    className="btn btn-primary"
                  >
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

                      <p>
                        Post a role and invite great people to apply.
                      </p>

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

                    <p>
                      Review applications submitted to your job listings.
                    </p>
                  </div>

                  <span className="count-badge">
                    {applications.length} applicants
                  </span>
                </div>

                {applications.length > 0 ? (
                  <div className="job-list">

                    {applications.map((application) => (
                      <article
                        className="applicant-card"
                        key={application.id}
                      >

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

                <p>
                  Track the progress of your job applications.
                </p>
              </div>

              <Link href="/" className="btn btn-primary">
                Find jobs
              </Link>
            </div>

            {applications.length > 0 ? (
              <div className="job-list">

                {applications.map((application) => (
                  <article className="job-card" key={application.id}>

                    <div className="job-main">
                      <h3>
                        {application.jobs?.title || 'Job listing'}
                      </h3>

                      <p className="company">
                        {application.jobs?.organizations?.name ||
                          'Organization'}

                        {application.jobs?.location
                          ? ` · ${application.jobs.location}`
                          : ''}
                      </p>

                      <div className="job-tags">
                        {application.jobs?.employment_type && (
                          <span className="tag">
                            {application.jobs.employment_type}
                          </span>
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

                      {application.jobs?.id && (
                        <Link
                          href={`/jobs/${application.jobs.id}`}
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
                <div className="empty-icon">✦</div>

                <h3>No applications yet</h3>

                <p>
                  You haven't applied to any jobs. Explore open roles and
                  submit your first application.
                </p>

                <Link
                  href="/"
                  className="btn btn-primary"
                >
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
