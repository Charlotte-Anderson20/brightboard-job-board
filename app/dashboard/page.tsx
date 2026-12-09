import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { SignOutButton } from '@/components/sign-out-button';
import { OrganizationSetup } from '@/components/organization-setup';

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

  let jobs: any[] = [];
  let applications: any[] = [];
  let organization: any = null;

  // ==========================================
  // ORGANIZATION DASHBOARD
  // ==========================================
  if (isOrg) {
    const { data: org } = await supabase
      .from('organizations')
      .select('id, name')
      .eq('owner_id', user.id)
      .maybeSingle();

    organization = org;

    if (org) {
      // Get organization's jobs
      const { data: jobData } = await supabase
        .from('jobs')
        .select('*')
        .eq('organization_id', org.id)
        .order('created_at', { ascending: false });

      jobs = jobData || [];

      // Get applications submitted to organization's jobs
      if (jobs.length > 0) {
        const jobIds = jobs.map((job) => job.id);

        const { data: applicantData, error } = await supabase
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

        if (error) {
          console.error('Error fetching applicants:', error.message);
        }

        applications = applicantData || [];
      }
    }
  }

  // ==========================================
  // JOB SEEKER DASHBOARD
  // ==========================================
  else {
    const { data } = await supabase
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
      .eq('applicant_id', user.id)
      .order('created_at', { ascending: false });

    applications = data || [];
  }

  // ==========================================
  // DASHBOARD UI
  // ==========================================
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
            <span style={{ fontSize: 13, color: '#718077' }}>
              {profile?.full_name || user.email}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="container">
        <div className="page-head">
          <h1>Your dashboard</h1>
          <p>
            {isOrg
              ? 'Manage your open roles and meet your next great teammate.'
              : 'Keep track of the opportunities you have applied for.'}
          </p>
        </div>

        {/* ==================================
            ORGANIZATION VIEW
        ================================== */}

        {isOrg ? (
          !organization ? (
            <OrganizationSetup ownerId={user.id} />
          ) : (
            <>
              {/* Job Listings */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 18,
                }}
              >
                <h2 style={{ font: '700 19px Manrope' }}>Your job listings</h2>

                <Link href="/dashboard/jobs/new" className="btn btn-primary">
                  + Post a job
                </Link>
              </div>

              <div className="job-list">
                {jobs.length ? (
                  jobs.map((job) => (
                    <div className="job-card" key={job.id}>
                      <div className="job-main">
                        <h3>{job.title}</h3>

                        <div className="company">
                          {job.location} · {job.employment_type}
                        </div>
                      </div>

                      <div className="dashboard-actions">
                        <Link
                          className="btn btn-soft btn-small"
                          href={`/dashboard/jobs/${job.id}/edit`}
                        >
                          Edit
                        </Link>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty">
                    <h3>Your first listing starts here</h3>
                    <p>Post a role and invite great people to apply.</p>
                  </div>
                )}
              </div>

              {/* ==================================
                  NEW: APPLICANT REVIEW SECTION
              ================================== */}

              <div style={{ marginTop: 48 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 18,
                  }}
                >
                  <h2 style={{ font: '700 19px Manrope' }}>
                    Job applicants ({applications.length})
                  </h2>
                </div>

                {applications.length > 0 ? (
                  <div className="job-list">
                    {applications.map((application: any) => (
                      <div
                        className="job-card"
                        key={application.id}
                        style={{
                          alignItems: 'flex-start',
                          flexDirection: 'column',
                          gap: 16,
                        }}
                      >
                        {/* Applicant Information */}
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            width: '100%',
                            flexWrap: 'wrap',
                            gap: 12,
                          }}
                        >
                          <div className="job-main">
                            <h3>
                              {application.profiles?.full_name || 'Applicant'}
                            </h3>

                            <div className="company">
                              Applied for:{' '}
                              {application.jobs?.title || 'Job listing'}
                            </div>

                            <div className="job-tags">
                              <span className="tag">
                                Applied{' '}
                                {new Date(
                                  application.created_at
                                ).toLocaleDateString()}
                              </span>

                              <span className="tag">
                                Status: {application.status}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Cover Letter */}
                        <div
                          style={{
                            width: '100%',
                            padding: 18,
                            background: '#f8faf9',
                            borderRadius: 10,
                            border: '1px solid #e5ebe7',
                          }}
                        >
                          <h4
                            style={{
                              fontSize: 14,
                              fontWeight: 700,
                              marginBottom: 10,
                            }}
                          >
                            Cover Letter
                          </h4>

                          <p
                            style={{
                              fontSize: 14,
                              lineHeight: 1.7,
                              color: '#526158',
                              whiteSpace: 'pre-wrap',
                              overflowWrap: 'anywhere',
                            }}
                          >
                            {application.cover_letter?.trim() ||
                              'No cover letter was provided.'}
                          </p>
                        </div>

                        {/* Applicant Actions */}
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            width: '100%',
                          }}
                        >
                          <Link
                            href={`/dashboard/jobs/${application.jobs?.id}/edit`}
                            className="btn btn-soft btn-small"
                          >
                            View job
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty">
                    <h3>No applicants yet</h3>
                    <p>
                      When candidates apply for your jobs, their applications
                      and cover letters will appear here.
                    </p>
                  </div>
                )}
              </div>
            </>
          )
        ) : (
          /* ==================================
              JOB SEEKER VIEW
          ================================== */

          <>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 18,
              }}
            >
              <h2 style={{ font: '700 19px Manrope' }}>My applications</h2>

              <Link href="/" className="btn btn-primary">
                Find jobs
              </Link>
            </div>

            {applications.length ? (
              <div className="job-list">
                {applications.map((application: any) => (
                  <div className="job-card" key={application.id}>
                    <div className="job-main">
                      <h3>{application.jobs?.title || 'Job listing'}</h3>

                      <div className="company">
                        {application.jobs?.organizations?.name ||
                          'Organization'}{' '}
                        · {application.jobs?.location || ''}
                      </div>

                      <div className="job-tags">
                        <span className="tag">
                          {application.jobs?.employment_type}
                        </span>

                        <span className="tag">
                          Applied{' '}
                          {new Date(
                            application.created_at
                          ).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="job-side">
                      <span className="tag">{application.status}</span>

                      <Link
                        className="btn btn-soft btn-small"
                        href={`/jobs/${application.jobs?.id}`}
                      >
                        View job
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty">
                <h3>No applications yet</h3>

                <p>
                  You haven't applied to any jobs. Explore open roles and submit
                  your first application.
                </p>

                <Link
                  href="/"
                  className="btn btn-primary"
                  style={{ marginTop: 12 }}
                >
                  Explore jobs
                </Link>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
