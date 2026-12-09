
import type { Database } from './database.types';

// ==========================================
// DATABASE ROW TYPES
// ==========================================

export type JobRow =
  Database['public']['Tables']['jobs']['Row'];

export type OrganizationRow =
  Database['public']['Tables']['organizations']['Row'];

export type ProfileRow =
  Database['public']['Tables']['profiles']['Row'];

export type ApplicationRow =
  Database['public']['Tables']['applications']['Row'];

// ==========================================
// JOB TYPE WITH ORGANIZATION RELATION
// ==========================================

export type Job = JobRow & {
  organizations?: {
    name: string;
    logo_url?: string | null;
  } | null;
};

// ==========================================
// INSERT TYPES
// ==========================================

export type JobInsert =
  Database['public']['Tables']['jobs']['Insert'];

export type OrganizationInsert =
  Database['public']['Tables']['organizations']['Insert'];

export type ApplicationInsert =
  Database['public']['Tables']['applications']['Insert'];

// ==========================================
// UPDATE TYPES
// ==========================================

export type JobUpdate =
  Database['public']['Tables']['jobs']['Update'];

export type OrganizationUpdate =
  Database['public']['Tables']['organizations']['Update'];

export type ApplicationUpdate =
  Database['public']['Tables']['applications']['Update'];

// ==========================================
// OTHER TYPES
// ==========================================

export type Organization = OrganizationRow;
export type Profile = ProfileRow;
export type Application = ApplicationRow;
