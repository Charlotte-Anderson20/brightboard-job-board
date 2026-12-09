Brightboard — Full-Stack Job Board

A modern, responsive job board built with Next.js App Router, TypeScript, React, and Supabase. Brightboard connects job seekers with growing organizations through a clean, accessible, and easy-to-use interface.

The project supports public job discovery, candidate and organization accounts, authentication, job management, and candidate applications.

Table of Contents

Project Overview

Features

Technology Stack

Project Structure

Requirements

Getting Started

Environment Configuration

Supabase Setup

Authentication and User Roles

Candidate Features

Organization Features

Job Applications

Running Locally

Database and Security

Troubleshooting

Production Deployment

Future Improvements

1. Project Overview

Brightboard is a full-stack recruitment platform designed to make job discovery and recruitment simpler.

The platform provides two primary account types:

Candidates: Browse available jobs, view job descriptions, submit applications, and track application status.

Organizations: Create an organization profile, publish job listings, and manage existing job posts.

Visitors can browse publicly available jobs without creating an account. Authentication is required for account-specific features, including submitting applications and managing job listings.

2. Features

Public Job Board

Responsive homepage and navigation.

Public job listings.

Individual job detail pages.

Keyword-based job search.

Employment type filtering.

Location filtering.

Remote job indicators.

Salary range display.

Organization information.

Recently published jobs.

Authentication

Candidate registration.

Organization registration.

Email and password login.

Supabase authentication.

Session management.

Automatic user profile creation.

Protected authenticated pages.

Role-based access control.

Candidate Dashboard

Candidate account information.

View submitted applications.

Track application statuses.

View application submission dates.

Submit applications to active jobs.

Optional cover letters.

Organization Dashboard

Organization onboarding.

Create organization profiles.

Publish job listings.

Edit existing job listings.

Delete job listings.

Manage published opportunities.

Associate jobs with the organization owner.

User Interface

Modern editorial-style design.

Light color palette.

Responsive layouts.

Mobile-friendly navigation.

Reusable components.

Clear calls to action.

Empty states and feedback messages.

3. Technology Stack

Technology

Purpose

Next.js 15

Full-stack React framework

React 19

User interface

TypeScript

Static typing

Supabase

Backend and database

Supabase Auth

User authentication

PostgreSQL

Relational database

Supabase SSR

Server-side authentication

CSS

Responsive styling

Lucide React

Interface icons

Node.js

JavaScript runtime

npm

Package management

4. Project Structure

The project follows the Next.js App Router directory structure.

brightboard-job-board/
│
├── app/
│   ├── dashboard/
│   │   └── page.tsx
│   │
│   ├── jobs/
│   │   └── [id]/
│   │       └── page.tsx
│   │
│   ├── login/
│   │   └── page.tsx
│   │
│   ├── signup/
│   │   └── page.tsx
│   │
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── search-jobs.tsx
│   └── ...
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   └── server.ts
│   │
│   └── types.ts
│
├── supabase/
│   └── schema.sql
│
├── middleware.ts
├── next.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md

Additional components and route files may be included depending on the project version.

5. Requirements

Before installing Brightboard, ensure the following software is available:

Node.js 20.9 or later.

npm.

A Supabase account.

A Supabase project.

Git (optional).

Check your installed versions:

node -v
npm -v

6. Getting Started

Step 1: Download the project

Download and extract the Brightboard project ZIP.

Open a terminal inside the extracted project directory.

For example, on Windows:

cd C:\Users\ASUS\Downloads\brightboard-job-board

Step 2: Install dependencies

Run:

npm install

This installs all dependencies specified in package.json.

Step 3: Create the environment file

Create a file named:

.env.local

Place it in the root directory, alongside package.json.

You can copy the example file:

Copy-Item .env.example .env.local

If the example file is unavailable, create .env.local manually.

7. Environment Configuration

Brightboard uses Supabase credentials to connect the Next.js application to the backend.

Add the following variables to .env.local:

NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY

Replace the example values with your actual Supabase project credentials.

Where to find the credentials

Open the Supabase Dashboard.

Select your project.

Open Project Settings.

Navigate to API or API Keys.

Copy the Project URL.

Copy the publishable key or legacy anon key.

Important security rules:

Never commit .env.local to Git.

Never expose a Supabase service-role key in browser code.

Never share private database credentials.

Keep .env.local in the project root.

Restart Next.js after changing environment variables.

The .env.local filename must not accidentally become .env.local.txt on Windows.

8. Supabase Setup

Brightboard uses Supabase for authentication, database storage, and access control.

Step 1: Create a Supabase project

Visit https://supabase.com.

Sign in or create an account.

Create a new project.

Choose a project name and database password.

Wait for the database to finish provisioning.

Step 2: Open SQL Editor

Inside your Supabase project:

Select SQL Editor.

Click New Query.

Open the project's supabase/schema.sql file.

Copy the SQL contents.

Paste them into the SQL Editor.

Click Run.

This initializes the original Brightboard database schema.

Step 3: Configure authentication URLs

Navigate to:

Authentication → URL Configuration

Set the Site URL to:

http://localhost:3000

Add this allowed redirect URL:

http://localhost:3000/**

This is useful when email confirmation is enabled.

Step 4: Configure email authentication

Navigate to:

Authentication → Providers → Email

Configure the email provider according to your requirements.

For local testing, check whether email confirmation is enabled. If it is enabled, users may need to confirm their email before logging in.

For production, configure an appropriate SMTP provider.

9. Authentication and User Roles

Brightboard supports two account roles.

Candidate

Candidates use Brightboard to search and apply for jobs.

Typical candidate permissions:

Browse public jobs.

View job details.

Submit applications.

View their own application history.

Organization

Organizations use Brightboard to publish and manage job opportunities.

Typical organization permissions:

Create an organization profile.

Publish job listings.

Edit their own job listings.

Delete their own job listings.

View applications associated with their jobs when the relevant application access policies are configured.

Profile creation

When a user registers, Supabase Auth stores the authentication account.

A database trigger creates the corresponding profile record.

The profile associates the authenticated user with their account role and basic information.

Existing users created before the trigger was installed may need a profile backfill.

10. Candidate Features

Candidates can use Brightboard to discover opportunities.

Finding jobs

The homepage provides:

Keyword search.

Employment type filters.

Location filters.

Job listing cards.

Organization names.

Salary information.

Remote work indicators.

Viewing job details

Selecting a listing opens its individual job page.

The job detail page provides information about the opportunity and the organization.

Applying for a job

Authenticated candidates can submit an application from the job detail page when the application workflow is installed.

The application includes:

Candidate account ID.

Job ID.

Optional cover letter.

Application status.

Submission timestamp.

My Applications

Candidates can access their dashboard to view submitted applications.

The dashboard can display:

Job title.

Application date.

Current application status.

Relevant job information.

Candidates should only be able to access their own application records.

11. Organization Features

Organizations can create and manage job opportunities.

Organization onboarding

After registering with the organization account type:

Log in to Brightboard.

Open the organization dashboard.

Complete the organization profile.

Save the profile.

Start publishing job opportunities.

Creating a job

An organization can provide:

Job title.

Job description.

Location.

Employment type.

Salary range.

Remote work availability.

The job is associated with the organization profile.

Managing listings

Organizations can:

View their job listings.

Create new listings.

Edit existing listings.

Delete listings.

Organization permissions should be enforced by database Row Level Security policies, not only by hiding interface controls.

12. Job Applications

Brightboard uses an applications database table to associate candidates with job listings.

Application database structure

Column

Description

id

Unique application identifier

job_id

Associated job

applicant_id

Candidate profile ID

cover_letter

Optional application letter

status

Current application status

created_at

Submission timestamp

updated_at

Last modification timestamp

Application statuses

The application workflow supports these statuses:

submitted

reviewing

shortlisted

accepted

rejected

Application rules

Only authenticated candidates can apply.

Applications must reference an existing active job.

The applicant ID must match the authenticated user's ID.

A candidate cannot submit duplicate applications for the same job.

Candidates can view their own applications.

Organizations can view applications associated with their own job listings when the employer SELECT policy is installed.

Installing the application database update

If the original Brightboard database schema has already been installed, do not recreate the existing base tables.

Instead, run the candidate application update SQL in the Supabase SQL Editor.

The update should:

Backfill missing profile records.

Create the applications table if necessary.

Add application indexes.

Enable Row Level Security.

Configure candidate application policies.

Configure organization application access.

Use the application SQL supplied with the project version you are running.

Important: Database setup and application interface setup are separate. The SQL creates the database structures and policies; the corresponding Next.js job detail and dashboard components must also be present for candidates to apply through the website.

13. Running Locally

After completing installation and Supabase configuration, start the development server:

npm run dev

Open your browser:

http://localhost:3000

The application should now load locally.

Available commands

Start development server:

npm run dev

Create a production build:

npm run build

Start production server:

npm run start

Run linting if configured:

npm run lint

14. Database and Security

Brightboard uses PostgreSQL through Supabase.

Main database tables

The original schema includes:

profiles

organizations

jobs

The application update adds:

applications

Row Level Security

Row Level Security (RLS) is used to protect user data.

Policies should ensure:

Public visitors can read active job listings.

Candidates can access their own profile and applications.

Candidates can only submit applications as themselves.

Organizations can manage only their own organization records and jobs.

Organizations can access applications associated with their own jobs.

Security recommendations

Keep RLS enabled on tables containing private information.

Never trust a user ID submitted by the browser without checking it against auth.uid().

Validate application submissions on the server and in database policies.

Never expose service-role credentials to client-side code.

Validate user input.

Use rate limiting to prevent spam applications.

Restrict file uploads if resumes or attachments are introduced.

15. Troubleshooting

Error: Your project's URL and Key are required

This usually means Supabase environment variables are missing or incorrectly named.

Check .env.local:

NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_KEY

Restart the development server:

npm run dev

Error: relation "profiles" already exists

This means the base database schema has already created the profiles table.

Do not drop the table.

Run only the application update SQL instead of rerunning the original schema.

Error: applications table does not exist

Open Supabase SQL Editor and run the candidate application SQL.

Verify that the applications table appears in Table Editor.

Error: duplicate key value violates unique constraint

This usually means the candidate has already applied for the same job.

Brightboard prevents duplicate applications for the same candidate and job.

Error: permission denied or Row Level Security violation

Check:

Whether the user is logged in.

Whether the profile exists.

Whether the profile role is candidate.

Whether the job is active.

Whether the application RLS policies are installed.

Whether the authenticated user's ID matches the application applicant ID.

Website returns 404

Check that:

The expected page files exist in the app directory.

The project is running from the correct directory.

The terminal does not show middleware or compilation errors.

The requested route matches the application's actual folder structure.

Next.js reports multiple lockfiles

Next.js may detect a package-lock.json in a parent directory.

If the parent lockfile is accidental and not used by another project, remove it. Otherwise, keep it and configure the Next.js tracing root if necessary.

SWC installation warning

If Next.js reports that its SWC dependencies are missing, stop the development server and reinstall dependencies.

On Windows PowerShell:

Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
npm install
npm run dev

16. Production Deployment

Brightboard can be deployed to a hosting platform that supports Next.js.

Recommended hosting

Vercel is a convenient deployment option for Next.js applications.

https://vercel.com

Deployment checklist

Before deploying:

Confirm the production build succeeds.

Configure production Supabase environment variables.

Configure the production Site URL in Supabase.

Add the production redirect URLs.

Confirm database migrations have been applied.

Verify Row Level Security policies.

Configure email confirmation.

Configure password recovery.

Test candidate registration and login.

Test organization registration and onboarding.

Test job creation and editing.

Test candidate applications.

Test application access restrictions.

Configure backups and monitoring.

Never use a development-only URL as the production authentication redirect.

17. Future Improvements

The following features can further improve Brightboard:

Candidate improvements

Resume uploads.

Candidate profile editing.

Skills and experience management.

Saved jobs.

Application withdrawal.

Email notifications.

Application history filters.

Organization improvements

Employer applicant-management dashboard.

Candidate profile previews.

Resume review.

Application status management.

Organization branding.

Multiple hiring team members.

Recruitment analytics.

Platform improvements

Advanced job search.

Pagination.

Full-text search.

Job recommendations.

Job alerts.

Email notifications.

Admin moderation.

Spam prevention.

Automated testing.

Audit logging.

Production monitoring.

License

This project is provided as a starter application. Add an appropriate open-source or commercial license before distributing it publicly.

Support and Development

Brightboard is built with Next.js and Supabase, making it suitable for further development into a full recruitment platform.

For development issues, check the terminal output, browser console, Supabase logs, and database policies first.

Brightboard — Thoughtful work. Better beginnings.