import { describe, it, expect } from 'vitest';

import {
  sanitizeSearchQuery,
  sanitizeLocation,
  buildJobFilters,
} from './search';

describe('sanitizeSearchQuery', () => {
  it('removes special PostgREST filter characters', () => {
    expect(
      sanitizeSearchQuery('React, Developer (Remote)')
    ).toBe('React Developer Remote');
  });

  it('removes quotation marks and backslashes', () => {
    expect(
      sanitizeSearchQuery(`"React" 'Developer' \\Remote`)
    ).toBe('React Developer Remote');
  });

  it('normalizes multiple spaces', () => {
    expect(
      sanitizeSearchQuery('React     Developer')
    ).toBe('React Developer');
  });

  it('trims whitespace', () => {
    expect(
      sanitizeSearchQuery('   Developer   ')
    ).toBe('Developer');
  });

  it('limits search queries to 100 characters', () => {
    expect(
      sanitizeSearchQuery('a'.repeat(150))
    ).toHaveLength(100);
  });

  it('returns an empty string for empty input', () => {
    expect(sanitizeSearchQuery('')).toBe('');
  });
});

describe('sanitizeLocation', () => {
  it('removes wildcard and escape characters', () => {
    expect(
      sanitizeLocation('Bangkok%_\\')
    ).toBe('Bangkok');
  });

  it('trims whitespace', () => {
    expect(
      sanitizeLocation('  Bangkok  ')
    ).toBe('Bangkok');
  });

  it('limits location to 100 characters', () => {
    expect(
      sanitizeLocation('B'.repeat(150))
    ).toHaveLength(100);
  });
});

describe('buildJobFilters', () => {
  it('builds valid search filters', () => {
    expect(
      buildJobFilters({
        q: 'React Developer',
        type: 'Full-time',
        location: 'Bangkok',
      })
    ).toEqual({
      searchTerm: 'React Developer',
      employmentType: 'Full-time',
      location: 'Bangkok',
    });
  });

  it('accepts all supported employment types', () => {
    const types = [
      'Full-time',
      'Part-time',
      'Contract',
      'Internship',
    ];

    types.forEach((type) => {
      expect(
        buildJobFilters({ type }).employmentType
      ).toBe(type);
    });
  });

  it('rejects unsupported employment types', () => {
    expect(
      buildJobFilters({
        type: 'Freelance',
      }).employmentType
    ).toBeUndefined();
  });

  it('handles missing parameters', () => {
    expect(buildJobFilters({})).toEqual({
      searchTerm: '',
      employmentType: undefined,
      location: '',
    });
  });

  it('sanitizes all filter inputs', () => {
    expect(
      buildJobFilters({
        q: 'React, Developer',
        type: 'Full-time',
        location: 'Bangkok%',
      })
    ).toEqual({
      searchTerm: 'React Developer',
      employmentType: 'Full-time',
      location: 'Bangkok',
    });
  });
});