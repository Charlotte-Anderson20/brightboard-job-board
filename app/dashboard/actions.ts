
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

const allowedStatuses = [
  'submitted',
  'reviewing',
  'shortlisted',
  'rejected',
  'accepted',
] as const;

export async function updateApplicationStatus(
  applicationId: string,
  status: string
) {
  if (!allowedStatuses.includes(status as typeof allowedStatuses[number])) {
    return { success: false, error: 'Invalid application status.' };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Please sign in again.' };
  }

  // Verify that the user owns an organization.
  const { data: organization, error: orgError } = await supabase
    .from('organizations')
    .select('id')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (orgError || !organization) {
    return { success: false, error: 'Organization not found.' };
  }

  // Get jobs belonging to this organization.
  const { data: jobs, error: jobsError } = await supabase
    .from('jobs')
    .select('id')
    .eq('organization_id', organization.id);

  if (jobsError || !jobs?.length) {
    return { success: false, error: 'No organization jobs found.' };
  }

  const jobIds = jobs.map((job) => job.id);

  // Only update applications belonging to those jobs.
  const { data, error } = await supabase
    .from('applications')
    .update({ status })
    .eq('id', applicationId)
    .in('job_id', jobIds)
    .select('id')
    .maybeSingle();

  if (error) {
    console.error('Status update error:', error.message);
    return { success: false, error: 'Could not update application status.' };
  }

  if (!data) {
    return { success: false, error: 'Application not found or access denied.' };
  }

  revalidatePath('/dashboard');

  return { success: true };
}
