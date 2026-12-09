import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { SignOutButton } from '@/components/sign-out-button';
import { OrganizationSetup } from '@/components/organization-setup';

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  const isOrg = profile?.role === 'organization';
  let jobs: any[] = [];
  let applications: any[] = [];
  let organization: any = null;
  if (isOrg) {
    const { data: org } = await supabase.from('organizations').select('id').eq('owner_id', user.id).maybeSingle();
    organization = org;
    if (org) {
      const { data } = await supabase.from('jobs').select('*').eq('organization_id', org.id).order('created_at', { ascending: false });
      jobs = data || [];
    }
  } else {
    const { data } = await supabase.from('applications').select('id,status,created_at,cover_letter,jobs(id,title,location,employment_type,organizations(name))').eq('applicant_id', user.id).order('created_at', { ascending: false });
    applications = data || [];
  }

  return <><header className="nav"><div className="container" style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><Link href="/" className="brand"><span className="brand-mark">b.</span> brightboard</Link><div className="navactions"><span style={{fontSize:13,color:'#718077'}}>{profile?.full_name || user.email}</span><SignOutButton/></div></div></header>
    <main className="container"><div className="page-head"><h1>Your dashboard</h1><p>{isOrg ? 'Manage your open roles and meet your next great teammate.' : 'Keep track of the opportunities you have applied for.'}</p></div>
      {isOrg ? !organization ? <OrganizationSetup ownerId={user.id}/> : <><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18}}><h2 style={{font:'700 19px Manrope'}}>Your job listings</h2><Link href="/dashboard/jobs/new" className="btn btn-primary">+ Post a job</Link></div><div className="job-list">{jobs.length ? jobs.map(j=><div className="job-card" key={j.id}><div className="job-main"><h3>{j.title}</h3><div className="company">{j.location} · {j.employment_type}</div></div><div className="dashboard-actions"><Link className="btn btn-soft btn-small" href={`/dashboard/jobs/${j.id}/edit`}>Edit</Link></div></div>) : <div className="empty"><h3>Your first listing starts here</h3>Post a role and invite great people to apply.</div>}</div></>
      : <><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18}}><h2 style={{font:'700 19px Manrope'}}>My applications</h2><Link href="/" className="btn btn-primary">Find jobs</Link></div>{applications.length ? <div className="job-list">{applications.map((application:any)=><div className="job-card" key={application.id}><div className="job-main"><h3>{application.jobs?.title || 'Job listing'}</h3><div className="company">{application.jobs?.organizations?.name || 'Organization'} · {application.jobs?.location || ''}</div><div className="job-tags"><span className="tag">{application.jobs?.employment_type}</span><span className="tag">Applied {new Date(application.created_at).toLocaleDateString()}</span></div></div><div className="job-side"><span className="tag">{application.status}</span><Link className="btn btn-soft btn-small" href={`/jobs/${application.jobs?.id}`}>View job</Link></div></div>)}</div> : <div className="empty"><h3>No applications yet</h3><p>You haven't applied to any jobs. Explore open roles and submit your first application.</p><Link href="/" className="btn btn-primary" style={{marginTop:12}}>Explore jobs</Link></div>}</>}
    </main></>;
}
