/** @vitest-environment jsdom */
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Job } from '@/lib/types';

import { useJobs } from './useJobs';

function createJob(overrides: Partial<Job>): Job {
  return {
    id: 'job-1',
    company: 'Acme',
    role: 'Engineer',
    status: 'Waiting',
    stage: 'CV',
    link: '',
    date_applied: '01.01.2026',
    latest_event_date: '01.01.2026',
    notes: '',
    description: '',
    activities: [],
    ...overrides,
  };
}

describe('useJobs', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('loads jobs and sets loading=false on success', async () => {
    const jobs = [createJob({ id: 'job-1' })];
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      json: async () => ({ success: true, data: jobs }),
    } as Response);

    const { result } = renderHook(() => useJobs());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.jobs).toHaveLength(1);
    expect(result.current.filteredJobs).toHaveLength(1);
  });

  it('applies filters and clearFilters behavior correctly', async () => {
    const jobs = [
      createJob({
        id: 'job-waiting',
        company: 'Acme',
        status: 'Waiting',
        stage: 'CV',
      }),
      createJob({
        id: 'job-interview',
        company: 'Beta',
        status: 'Interviewing',
        stage: '1st interview',
      }),
      createJob({
        id: 'job-nohire',
        company: 'Gamma',
        status: 'No hire',
        stage: 'CV',
      }),
    ];

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      json: async () => ({ success: true, data: jobs }),
    } as Response);

    const { result } = renderHook(() => useJobs());
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Default statuses: Waiting, Interviewing, Planned (No hire should be hidden).
    expect(result.current.filteredJobs.map((j) => j.id)).toEqual([
      'job-waiting',
      'job-interview',
    ]);

    act(() => {
      result.current.handleFilterChange('company', 'Acme');
    });
    expect(result.current.filteredJobs.map((j) => j.id)).toEqual([
      'job-waiting',
    ]);

    act(() => {
      result.current.clearFilters();
    });
    expect(result.current.filteredJobs.map((j) => j.id)).toEqual([
      'job-waiting',
      'job-interview',
      'job-nohire',
    ]);
  });

  it('refreshJobs triggers another fetch', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      json: async () => ({ success: true, data: [createJob({ id: 'job-1' })] }),
    } as Response);

    const { result } = renderHook(() => useJobs());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.refreshJobs();
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
