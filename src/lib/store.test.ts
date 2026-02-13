import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createMockRow, createMockSheet } from '@/test/factories/sheets';

const mockLoadSheets = vi.fn();

vi.mock('@/lib/googleSheets', () => ({
  loadSheets: (...args: unknown[]) => mockLoadSheets(...args),
}));

import { getCachedData, invalidateCache } from './store';

describe('store', () => {
  beforeEach(() => {
    invalidateCache();
    mockLoadSheets.mockReset();
  });

  it('returns cached data within TTL without refetching sheets', async () => {
    const jobsSheet = createMockSheet([
      createMockRow({
        id: 'job-1',
        company: 'Acme',
        role: 'Engineer',
        status: 'Waiting',
        stage: 'CV',
        link: '',
        date_applied: '13.2.2026',
        notes: '',
        description: '',
      }),
    ]);
    const activitiesSheet = createMockSheet([
      createMockRow({
        id: 'act-1',
        job_id: 'job-1',
        date: '14.2.2026',
        action: 'Interview',
        notes: '',
      }),
    ]);

    mockLoadSheets.mockResolvedValue({ jobsSheet, activitiesSheet });

    await getCachedData();
    await getCachedData();

    expect(mockLoadSheets).toHaveBeenCalledTimes(1);
    expect(jobsSheet.getRows).toHaveBeenCalledTimes(1);
    expect(activitiesSheet.getRows).toHaveBeenCalledTimes(1);
  });

  it('bypasses cache when forceRefresh=true', async () => {
    const jobsSheet = createMockSheet([]);
    const activitiesSheet = createMockSheet([]);
    mockLoadSheets.mockResolvedValue({ jobsSheet, activitiesSheet });

    await getCachedData();
    await getCachedData(true);

    expect(mockLoadSheets).toHaveBeenCalledTimes(2);
  });

  it('invalidates cache and refetches after invalidateCache()', async () => {
    const jobsSheet = createMockSheet([]);
    const activitiesSheet = createMockSheet([]);
    mockLoadSheets.mockResolvedValue({ jobsSheet, activitiesSheet });

    await getCachedData();
    invalidateCache();
    await getCachedData();

    expect(mockLoadSheets).toHaveBeenCalledTimes(2);
  });

  it('normalizes dates and computes latest_event_date from activities', async () => {
    const jobsSheet = createMockSheet([
      createMockRow(
        {
          id: 'job-1',
          company: 'Acme',
          role: 'Engineer',
          status: 'Waiting',
          stage: 'CV',
          link: '',
          date_applied: '2026-2-5',
          notes: '',
          description: '',
        },
        ['job-1', 'Acme', 'Engineer', 'Waiting', 'CV', '', '2026-2-5', '', '']
      ),
    ]);

    const activitiesSheet = createMockSheet([
      createMockRow({
        id: 'act-1',
        job_id: 'job-1',
        date: '6/2/2026',
        action: 'Phone screen',
        notes: '',
      }),
      createMockRow({
        id: 'act-2',
        job_id: 'job-1',
        date: '13.2.2026',
        action: 'Interview',
        notes: '',
      }),
    ]);

    mockLoadSheets.mockResolvedValue({ jobsSheet, activitiesSheet });

    const data = await getCachedData();

    expect(data.jobs).toHaveLength(1);
    expect(data.jobs[0].date_applied).toBe('05.02.2026');
    expect(data.jobs[0].latest_event_date).toBe('13.02.2026');
    expect(data.jobs[0].activities[0].date).toBe('06.02.2026');
    expect(data.jobs[0].activities[1].date).toBe('13.02.2026');
  });
});
