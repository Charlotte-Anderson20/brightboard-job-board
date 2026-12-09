export type Job = {
  id: string;
  organization_id: string;
  title: string;
  description: string;
  location: string;
  employment_type: string;
  salary_range: string | null;
  is_remote: boolean;
  is_active: boolean;
  created_at: string;
  organizations?: { name: string; logo_url?: string | null };
};
