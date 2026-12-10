
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { createClientMock, revalidatePathMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  revalidatePathMock: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}));

vi.mock('next/cache', () => ({
  revalidatePath: revalidatePathMock,
}));

import { updateApplicationStatus } from './actions';

type DbResult = {
  data: unknown;
  error: { message: string } | null;
};

function makeQuery(result: DbResult) {
  const query = {
    select: vi.fn(),
    eq: vi.fn(),
    in: vi.fn(),
    update: vi.fn(),
    maybeSingle: vi.fn(async () => result),
    then: (
      resolve: (value: DbResult) => unknown,
      reject?: (reason: unknown) => unknown
    ) => Promise.resolve(result).then(resolve, reject),
  };

  query.select.mockReturnValue(query);
  query.eq.mockReturnValue(query);
  query.in.mockReturnValue(query);
  query.update.mockReturnValue(query);

  return query;
}

function setup(user = { id: 'user-1' }) {
  const organizationQuery = makeQuery({
    data: { id: 'org-1' },
    error: null,
  });

  const jobsQuery = makeQuery({
    data: [{ id: 'job-1' }],
    error: null,
  });

  const applicationsQuery = makeQuery({
    data: { id: 'application-1' },
    error: null,
  });

  const supabase = {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user },
      }),
    },
    from: vi.fn((table: string) => {
      if (table === 'organizations') return organizationQuery;
      if (table === 'jobs') return jobsQuery;
      if (table === 'applications') return applicationsQuery;

      throw new Error(`Unexpected table: ${table}`);
    }),
  };

  createClientMock.mockResolvedValue(supabase);

  return {
    supabase,
    organizationQuery,
    jobsQuery,
    applicationsQuery,
  };
}

describe('updateApplicationStatus', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects an invalid application status', async () => {
    const result = await updateApplicationStatus(
      'application-1',
      'invalid-status'
    );

    expect(result).toEqual({
      success: false,
      error: 'Invalid application status.',
    });

    expect(createClientMock).not.toHaveBeenCalled();
  });

  it('rejects users who are not signed in', async () => {
    const { supabase } = setup(null as never);

    const result = await updateApplicationStatus(
      'application-1',
      'reviewing'
    );

    expect(result).toEqual({
      success: false,
      error: 'Please sign in again.',
    });

    expect(supabase.from).not.toHaveBeenCalled();
  });

  it('rejects users without an organization', async () => {
    const { organizationQuery } = setup();

    organizationQuery.maybeSingle.mockResolvedValue({
      data: null,
      error: null,
    });

    const result = await updateApplicationStatus(
      'application-1',
      'reviewing'
    );

    expect(result).toEqual({
      success: false,
      error: 'Organization not found.',
    });
  });

  it('rejects organization lookup errors', async () => {
    const { organizationQuery } = setup();

    organizationQuery.maybeSingle.mockResolvedValue({
      data: null,
      error: { message: 'Database error' },
    });

    const result = await updateApplicationStatus(
      'application-1',
      'reviewing'
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe('Organization not found.');
  });

  it('rejects organizations without jobs', async () => {
    const { jobsQuery } = setup();

    const result = {
      data: [],
      error: null,
    };

    // The jobs query is awaited directly.
    jobsQuery.then = (
      resolve: (value: DbResult) => unknown,
      reject?: (reason: unknown) => unknown
    ) => Promise.resolve(result).then(resolve, reject);

    const response = await updateApplicationStatus(
      'application-1',
      'reviewing'
    );

    expect(response).toEqual({
      success: false,
      error: 'No organization jobs found.',
    });
  });

  it('rejects application update database errors', async () => {
    const { applicationsQuery } = setup();

    applicationsQuery.maybeSingle.mockResolvedValue({
      data: null,
      error: { message: 'Update failed' },
    });

    const result = await updateApplicationStatus(
      'application-1',
      'rejected'
    );

    expect(result).toEqual({
      success: false,
      error: 'Could not update application status.',
    });

    expect(revalidatePathMock).not.toHaveBeenCalled();
  });

  it('rejects applications not owned by the organization', async () => {
    const { applicationsQuery } = setup();

    applicationsQuery.maybeSingle.mockResolvedValue({
      data: null,
      error: null,
    });

    const result = await updateApplicationStatus(
      'application-1',
      'shortlisted'
    );

    expect(result).toEqual({
      success: false,
      error: 'Application not found or access denied.',
    });

    expect(revalidatePathMock).not.toHaveBeenCalled();
  });

  it('updates an application successfully', async () => {
    const { applicationsQuery } = setup();

    const result = await updateApplicationStatus(
      'application-1',
      'accepted'
    );

    expect(result).toEqual({
      success: true,
    });

    expect(applicationsQuery.update).toHaveBeenCalledWith({
      status: 'accepted',
    });

    expect(applicationsQuery.eq).toHaveBeenCalledWith(
      'id',
      'application-1'
    );

    expect(applicationsQuery.in).toHaveBeenCalledWith(
      'job_id',
      ['job-1']
    );

    expect(revalidatePathMock).toHaveBeenCalledWith('/dashboard');
  });
});
