// lib/jobs/search.ts

export const ALLOWED_EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
] as const;

export type EmploymentType =
  (typeof ALLOWED_EMPLOYMENT_TYPES)[number];

export type JobSearchParams = {
  q?: string;
  type?: string;
  location?: string;
};

// Sanitize search input before using it in PostgREST filters.
export function sanitizeSearchQuery(value: string): string {
  return value
    .replace(/[,%()"'\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
}

// Sanitize location input.
export function sanitizeLocation(value: string): string {
  return value
    .replace(/[%_\\]/g, '')
    .trim()
    .slice(0, 100);
}

// Build validated job filters.
export function buildJobFilters(params: JobSearchParams) {
  const searchTerm = sanitizeSearchQuery(params.q || '');

  const employmentType =
    params.type &&
    ALLOWED_EMPLOYMENT_TYPES.includes(
      params.type as EmploymentType
    )
      ? (params.type as EmploymentType)
      : undefined;

  const location = sanitizeLocation(params.location || '');

  return {
    searchTerm,
    employmentType,
    location,
  };
}