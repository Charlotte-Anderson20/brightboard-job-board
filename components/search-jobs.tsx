
'use client';

import { Search, MapPin } from 'lucide-react';

export function SearchJobs({
  initialQuery,
  initialLocation,
}: {
  initialQuery: string;
  initialLocation: string;
}) {
  return (
    <form action="/" className="search-panel">
      <label className="search-field">
        <Search size={19} aria-hidden="true" />
        <input
          name="q"
          defaultValue={initialQuery}
          placeholder="Job title, skill, or company"
          aria-label="Search by job title, skill, or company"
        />
      </label>

      <label className="search-field">
        <MapPin size={19} aria-hidden="true" />
        <input
          name="location"
          defaultValue={initialLocation}
          placeholder="City or remote"
          aria-label="Search by location or remote"
        />
      </label>

      <button className="btn btn-primary" type="submit">
        Search jobs
      </button>
    </form>
  );
}
