import Link from 'next/link';
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
  Sparkles,
  Clock3,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { Job } from '@/lib/types';
import { SearchJobs } from '@/components/search-jobs';

// Escape characters that have special meaning in PostgREST filter expressions.
function sanitizeSearchQuery(value: string): string {
  return value
    .replace(/[,%()"'\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    type?: string;
    location?: string;
  }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  // Sanitize search input before using it in PostgREST filters.
  const searchTerm = sanitizeSearchQuery(params.q || '');

  // Build jobs query.
  let query = supabase
    .from('jobs')
    .select('*, organizations(name, logo_url)')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(30);

  // Search by job title or description.
  if (searchTerm) {
    query = query.or(
      `title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`
    );
  }

  // Filter by employment type.
  const allowedTypes = ['Full-time', 'Part-time', 'Contract', 'Internship'];

  if (params.type && allowedTypes.includes(params.type)) {
    query = query.eq('employment_type', params.type);
  }

  // Filter by location.
  const location = (params.location || '')
    .replace(/[%_\\]/g, '')
    .trim()
    .slice(0, 100);

  if (location) {
    query = query.ilike('location', `%${location}%`);
  }

  // Fetch jobs.
  const { data, error } = await query;

  if (error) {
    console.error('Error fetching jobs:', error.message);
  }

  // Get authenticated user.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const jobs = (data || []) as unknown as Job[];

  return (
    <>
      {/* NAVIGATION */}
      <header className="nav">
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Link href="/" className="brand">
            <span className="brand-mark">b.</span> brightboard
          </Link>

          <nav className="navlinks">
            <a href="#jobs">Find a job</a>
            <a href="#about">For teams</a>
          </nav>

          <div className="navactions">
            {user ? (
              <Link className="btn btn-primary btn-small" href="/dashboard">
                My dashboard <ArrowUpRight size={15} />
              </Link>
            ) : (
              <>
                <Link className="btn btn-outline btn-small" href="/login">
                  Log in
                </Link>

                <Link className="btn btn-primary btn-small" href="/signup">
                  Get started <ArrowUpRight size={15} />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="hero">
        <div className="container">
          <div className="eyebrow">
            <Sparkles size={14} />A better way to find your next thing
          </div>

          <h1>
            Good work starts
            <br />
            with <span>the right place.</span>
          </h1>

          <p>
            Discover thoughtful teams, meaningful roles, and opportunities that
            move your career forward.
          </p>

          <SearchJobs
            initialQuery={params.q || ''}
            initialLocation={params.location || ''}
          />

          <div className="hero-meta">
            <span>
              <strong>Curated roles</strong> from growing teams
            </span>

            <span>✳ &nbsp;Fresh opportunities every week</span>
          </div>
        </div>
      </section>

      {/* JOB LISTINGS */}
      <section className="section" id="jobs">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Explore opportunities</h2>
              <p>Find a role that fits the way you want to work.</p>
            </div>

            <span className="pill-count">{jobs.length} open roles</span>
          </div>

          <div className="jobs-layout">
            {/* FILTER SIDEBAR */}
            <aside className="filters">
              <div className="filter-title">Refine your search</div>

              <form action="/" method="get">
                {/* Preserve search keyword when filtering */}
                {params.q && <input type="hidden" name="q" value={params.q} />}

                <div className="filter-group">
                  <h4>Employment type</h4>

                  {['Full-time', 'Part-time', 'Contract', 'Internship'].map(
                    (type) => (
                      <label className="filter-option" key={type}>
                        <input
                          type="radio"
                          name="type"
                          value={type}
                          defaultChecked={params.type === type}
                        />
                        {type}
                      </label>
                    )
                  )}
                </div>

                <div className="filter-group">
                  <h4>Location</h4>

                  <input
                    name="location"
                    defaultValue={params.location}
                    placeholder="City or remote"
                    maxLength={100}
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #e6ece6',
                      borderRadius: 9,
                      fontSize: 12,
                    }}
                  />
                </div>

                <button className="btn btn-soft full btn-small" type="submit">
                  Apply filters
                </button>

                <Link
                  href="/"
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    fontSize: 11,
                    color: '#829087',
                    marginTop: 12,
                  }}
                >
                  Clear all
                </Link>
              </form>
            </aside>

            {/* JOB RESULTS */}
            <div className="job-list">
              {jobs.length ? (
                jobs.map((job) => <JobCard key={job.id} job={job} />)
              ) : (
                <div className="empty">
                  <h3>No roles found just yet</h3>
                  <p>Try another keyword or clear your filters.</p>
                </div>
              )}
            </div>
          </div>

          {/* ORGANIZATION CTA */}
          <div className="cta" id="about">
            <div>
              <h2>Building a team?</h2>
              <p>
                Meet the people who are excited to do their best work with you.
              </p>
            </div>

            <Link href="/signup?role=organization" className="btn">
              Post a job <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="container footer">
        <Link href="/" className="brand" style={{ fontSize: 18 }}>
          <span className="brand-mark">b.</span> brightboard
        </Link>

        <span>
          Thoughtful work. Better beginnings. © {new Date().getFullYear()}{' '}
          Brightboard
        </span>
      </footer>
    </>
  );
}

// ==========================================
// JOB CARD COMPONENT
// ==========================================

function JobCard({ job }: { job: Job }) {
  const name = job.organizations?.name || 'Growing team';

  return (
    <Link href={`/jobs/${job.id}`} className="job-card">
      <div className="company-logo">{name.slice(0, 1).toUpperCase()}</div>

      <div className="job-main">
        <h3>{job.title}</h3>

        <div className="company">{name}</div>

        <div className="job-tags">
          <span className="tag">{job.location}</span>

          <span className="tag">{job.employment_type}</span>

          {job.is_remote && <span className="tag">Remote</span>}
        </div>
      </div>

      <div className="job-side">
        <div>
          {new Date(job.created_at).toLocaleDateString('en', {
            month: 'short',
            day: 'numeric',
          })}
        </div>

        <div className="salary">{job.salary_range || 'Competitive'}</div>
      </div>
    </Link>
  );
}
