import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createMockRow, createMockSheet } from '@/test/factories/sheets';

const mockLoadSheets = vi.fn();
const mockGetCachedData = vi.fn();
const mockInvalidateCache = vi.fn();

vi.mock('@/lib/googleSheets', () => ({
  loadSheets: (...args: unknown[]) => mockLoadSheets(...args),
}));

vi.mock('@/lib/store', () => ({
  getCachedData: (...args: unknown[]) => mockGetCachedData(...args),
  invalidateCache: (...args: unknown[]) => mockInvalidateCache(...args),
}));

import { GET, PATCH } from './route';

const params = { params: Promise.resolve({ id: 'job-1' }) };

describe('/api/jobs/[id] route', () => {
  beforeEach(() => {
    mockLoadSheets.mockReset();
    mockGetCachedData.mockReset();
    mockInvalidateCache.mockReset();
  });

  it('GET returns 404 when job is missing', async () => {
    mockGetCachedData.mockResolvedValue({ jobs: [] });

    const response = await GET(new Request('http://localhost/api/jobs/job-1'), params);
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
  });

  it('GET returns job data when found', async () => {
    mockGetCachedData.mockResolvedValue({
      jobs: [{ id: 'job-1', company: 'Acme' }],
    });

    const response = await GET(new Request('http://localhost/api/jobs/job-1'), params);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.id).toBe('job-1');
  });

  it('PATCH UPDATE_JOB updates fields and syncs initial activity date', async () => {
    const jobRow = createMockRow({
      id: 'job-1',
      company: 'Old Co',
      role: 'Old Role',
      link: '',
      date_applied: '01.01.2026',
      status: 'Waiting',
      stage: 'CV',
      notes: '',
      description: '',
    });
    const initialActivity = createMockRow({
      id: 'act-1',
      job_id: 'job-1',
      date: '01.01.2026',
      action: 'Applied',
      notes: 'Initial entry',
    });
    const activitiesSheet = createMockSheet([initialActivity]);
    const jobsSheet = createMockSheet([jobRow]);
    mockLoadSheets.mockResolvedValue({ jobsSheet, activitiesSheet });

    const response = await PATCH(
      new Request('http://localhost/api/jobs/job-1', {
        method: 'PATCH',
        body: JSON.stringify({
          type: 'UPDATE_JOB',
          company: 'New Co',
          role: 'Engineer',
          link: 'https://example.com',
          date_applied: '2026-2-5',
          status: 'Interviewing',
          stage: '1st interview',
          notes: 'note',
          description: 'desc',
        }),
      }),
      params
    );

    expect(response.status).toBe(200);
    expect(jobRow.values.company).toBe('New Co');
    expect(jobRow.values.role).toBe('Engineer');
    expect(jobRow.values.link).toBe('https://example.com');
    expect(jobRow.values.date_applied).toBe('05.02.2026');
    expect(jobRow.values.status).toBe('Interviewing');
    expect(jobRow.values.stage).toBe('1st interview');
    expect(jobRow.values.notes).toBe('note');
    expect(jobRow.values.description).toBe('desc');
    expect(initialActivity.values.date).toBe('05.02.2026');
    expect(initialActivity.save).toHaveBeenCalledTimes(1);
    expect(jobRow.save).toHaveBeenCalledTimes(1);
    expect(mockInvalidateCache).toHaveBeenCalledTimes(1);
  });

  it('PATCH ADD_ACTIVITY writes activity and updates status/stage', async () => {
    const jobRow = createMockRow({
      id: 'job-1',
      status: 'Waiting',
      stage: 'CV',
    });
    const jobsSheet = createMockSheet([jobRow]);
    const activitiesSheet = createMockSheet([]);
    mockLoadSheets.mockResolvedValue({ jobsSheet, activitiesSheet });

    const uuidSpy = vi.spyOn(globalThis.crypto, 'randomUUID').mockReturnValue('act-id');

    const response = await PATCH(
      new Request('http://localhost/api/jobs/job-1', {
        method: 'PATCH',
        body: JSON.stringify({
          type: 'ADD_ACTIVITY',
          date: '2026-2-5',
          action: 'Interview',
          notes: 'scheduled',
          updateStatus: 'Interviewing',
          updateStage: '1st interview',
        }),
      }),
      params
    );

    expect(response.status).toBe(200);
    expect(activitiesSheet.addRow).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'act-id',
        job_id: 'job-1',
        date: '05.02.2026',
        action: 'Interview',
      })
    );
    expect(jobRow.values.status).toBe('Interviewing');
    expect(jobRow.values.stage).toBe('1st interview');
    expect(jobRow.save).toHaveBeenCalledTimes(1);
    expect(mockInvalidateCache).toHaveBeenCalledTimes(1);

    uuidSpy.mockRestore();
  });

  it('PATCH UPDATE_ACTIVITY updates only matching activityId and job_id', async () => {
    const target = createMockRow({
      id: 'act-1',
      job_id: 'job-1',
      date: '01.01.2026',
      action: 'Old',
      notes: 'Old',
    });
    const nonTarget = createMockRow({
      id: 'act-1',
      job_id: 'job-other',
      date: '02.01.2026',
      action: 'Other',
      notes: 'Other',
    });

    const jobsSheet = createMockSheet([]);
    const activitiesSheet = createMockSheet([target, nonTarget]);
    mockLoadSheets.mockResolvedValue({ jobsSheet, activitiesSheet });

    const response = await PATCH(
      new Request('http://localhost/api/jobs/job-1', {
        method: 'PATCH',
        body: JSON.stringify({
          type: 'UPDATE_ACTIVITY',
          activityId: 'act-1',
          date: '2026-2-5',
          action: 'Updated',
          notes: 'Updated notes',
        }),
      }),
      params
    );

    expect(response.status).toBe(200);
    expect(target.values.date).toBe('05.02.2026');
    expect(target.values.action).toBe('Updated');
    expect(target.values.notes).toBe('Updated notes');
    expect(target.save).toHaveBeenCalledTimes(1);
    expect(nonTarget.values.action).toBe('Other');
    expect(nonTarget.save).toHaveBeenCalledTimes(0);
  });

  it('PATCH returns 500 on errors', async () => {
    const jobsSheet = createMockSheet([]);
    const activitiesSheet = createMockSheet([]);
    activitiesSheet.addRow = vi.fn(async () => {
      throw new Error('write failed');
    });
    mockLoadSheets.mockResolvedValue({ jobsSheet, activitiesSheet });

    const response = await PATCH(
      new Request('http://localhost/api/jobs/job-1', {
        method: 'PATCH',
        body: JSON.stringify({
          type: 'ADD_ACTIVITY',
          date: '2026-2-5',
          action: 'Interview',
        }),
      }),
      params
    );

    expect(response.status).toBe(500);
  });
});
