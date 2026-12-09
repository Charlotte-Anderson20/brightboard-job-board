-- Brightboard database schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'candidate' check (role in ('candidate','organization')),
  created_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  name text not null,
  website text,
  description text,
  logo_url text,
  created_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  description text not null,
  location text not null,
  employment_type text not null default 'Full-time',
  salary_range text,
  is_remote boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index jobs_active_created_idx on public.jobs(is_active, created_at desc);
create index jobs_title_search_idx on public.jobs using gin(to_tsvector('english', title || ' ' || description));

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.jobs enable row level security;

create policy "Profiles are viewable by owner" on public.profiles for select using (auth.uid() = id);
create policy "Users can create own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Organizations are public" on public.organizations for select using (true);
create policy "Owners create organization" on public.organizations for insert with check (auth.uid() = owner_id);
create policy "Owners update organization" on public.organizations for update using (auth.uid() = owner_id);
create policy "Owners delete organization" on public.organizations for delete using (auth.uid() = owner_id);

create policy "Active jobs are public; owners see all their jobs" on public.jobs for select
using (is_active = true or exists(select 1 from public.organizations o where o.id = organization_id and o.owner_id = auth.uid()));
create policy "Owners create jobs" on public.jobs for insert
with check (exists(select 1 from public.organizations o where o.id = organization_id and o.owner_id = auth.uid()));
create policy "Owners update jobs" on public.jobs for update
using (exists(select 1 from public.organizations o where o.id = organization_id and o.owner_id = auth.uid()))
with check (exists(select 1 from public.organizations o where o.id = organization_id and o.owner_id = auth.uid()));
create policy "Owners delete jobs" on public.jobs for delete
using (exists(select 1 from public.organizations o where o.id = organization_id and o.owner_id = auth.uid()));

-- Create profile automatically after signup using trusted auth metadata.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''),
          case when new.raw_user_meta_data->>'role' = 'organization' then 'organization' else 'candidate' end);
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Organization account onboarding: after signup, create an organization row.
-- For production, add an organization setup form before allowing job creation.


-- Candidate applications. Safe to run after the base schema above.
-- Backfill profiles for accounts that existed before the signup trigger was installed.
insert into public.profiles (id, full_name, role)
select u.id,
       coalesce(u.raw_user_meta_data->>'full_name', ''),
       case when u.raw_user_meta_data->>'role' = 'organization' then 'organization' else 'candidate' end
from auth.users u
on conflict (id) do nothing;

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  cover_letter text,
  status text not null default 'submitted' check (status in ('submitted','reviewing','shortlisted','rejected','accepted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, applicant_id)
);
create index if not exists applications_applicant_created_idx on public.applications(applicant_id, created_at desc);
create index if not exists applications_job_created_idx on public.applications(job_id, created_at desc);
alter table public.applications enable row level security;
drop policy if exists "Candidates view own applications" on public.applications;
drop policy if exists "Candidates apply to active jobs" on public.applications;
drop policy if exists "Hiring teams view applications for their jobs" on public.applications;
create policy "Candidates view own applications" on public.applications for select
using (auth.uid() = applicant_id);
create policy "Candidates apply to active jobs" on public.applications for insert
with check (
  auth.uid() = applicant_id
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'candidate')
  and exists (select 1 from public.jobs j where j.id = job_id and j.is_active = true)
);
create policy "Hiring teams view applications for their jobs" on public.applications for select
using (exists (
  select 1 from public.jobs j
  join public.organizations o on o.id = j.organization_id
  where j.id = job_id and o.owner_id = auth.uid()
));
