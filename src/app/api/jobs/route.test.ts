import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockLoadSheets = vi.fn();
const mockGetCachedData = vi.fn();
const mockInvalidateCache = vi.fn();
const mockGetTodayDeDate = vi.fn(() => '13.02.2026');

vi.mock('@/lib/googleSheets', () => ({
  loadSheets: (...args: unknown[]) => mockLoadSheets(...args),
}));

vi.mock('@/lib/store', () => ({
  getCachedData: (...args: unknown[]) => mockGetCachedData(...args),
  invalidateCache: (...args: unknown[]) => mockInvalidateCache(...args),
}));

vi.mock('@/lib/dateUtils', async () => {
  const actual = await vi.importActual<typeof import('@/lib/dateUtils')>(
    '@/lib/dateUtils'
  );
  return {
    ...actual,
    getTodayDeDate: () => mockGetTodayDeDate(),
  };
});

import { GET, POST } from './route';

describe('/api/jobs route', () => {
  beforeEach(() => {
    mockLoadSheets.mockReset();
    mockGetCachedData.mockReset();
    mockInvalidateCache.mockReset();
    mockGetTodayDeDate.mockClear();
  });

  it('GET uses force refresh when query has refresh=true', async () => {
    mockGetCachedData.mockResolvedValue({ jobs: [{ id: 'job-1' }] });

    const response = await GET(new Request('http://localhost/api/jobs?refresh=true'));
    const json = await response.json();

    expect(mockGetCachedData).toHaveBeenCalledWith(true);
    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
  });

  it('GET uses cached mode by default', async () => {
    mockGetCachedData.mockResolvedValue({ jobs: [] });

    const response = await GET(new Request('http://localhost/api/jobs'));

    expect(mockGetCachedData).toHaveBeenCalledWith(false);
    expect(response.status).toBe(200);
  });

  it('GET returns 500 on failure', async () => {
    mockGetCachedData.mockRejectedValue(new Error('boom'));

    const response = await GET(new Request('http://localhost/api/jobs'));
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.success).toBe(false);
  });

  it('POST writes jobs and activities with canonical date', async () => {
    const jobsSheet = { addRow: vi.fn(async () => undefined) };
    const activitiesSheet = { addRow: vi.fn(async () => undefined) };
    mockLoadSheets.mockResolvedValue({ jobsSheet, activitiesSheet });

    const uuidSpy = vi
      .spyOn(globalThis.crypto, 'randomUUID')
      .mockReturnValueOnce('job-id')
      .mockReturnValueOnce('act-id');

    const response = await POST(
      new Request('http://localhost/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          company: 'Acme',
          role: 'Engineer',
          date: '2026-2-5',
          notes: 'note',
        }),
      })
    );

    expect(response.status).toBe(200);
    expect(jobsSheet.addRow).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'job-id',
        date_applied: '05.02.2026',
      })
    );
    expect(activitiesSheet.addRow).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'act-id',
        job_id: 'job-id',
        date: '05.02.2026',
      })
    );
    expect(mockInvalidateCache).toHaveBeenCalledTimes(1);

    uuidSpy.mockRestore();
  });

  it('POST uses fallback today date when date is not provided', async () => {
    const jobsSheet = { addRow: vi.fn(async () => undefined) };
    const activitiesSheet = { addRow: vi.fn(async () => undefined) };
    mockLoadSheets.mockResolvedValue({ jobsSheet, activitiesSheet });

    const uuidSpy = vi
      .spyOn(globalThis.crypto, 'randomUUID')
      .mockReturnValueOnce('job-id')
      .mockReturnValueOnce('act-id');

    await POST(
      new Request('http://localhost/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          company: 'Acme',
          role: 'Engineer',
        }),
      })
    );

    expect(mockGetTodayDeDate).toHaveBeenCalledTimes(1);
    expect(jobsSheet.addRow).toHaveBeenCalledWith(
      expect.objectContaining({
        date_applied: '13.02.2026',
      })
    );

    uuidSpy.mockRestore();
  });

  it('POST returns 500 when sheet write fails', async () => {
    const jobsSheet = { addRow: vi.fn(async () => undefined) };
    const activitiesSheet = {
      addRow: vi.fn(async () => {
        throw new Error('write failed');
      }),
    };
    mockLoadSheets.mockResolvedValue({ jobsSheet, activitiesSheet });

    const response = await POST(
      new Request('http://localhost/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          company: 'Acme',
          role: 'Engineer',
          date: '2026-2-5',
        }),
      })
    );

    expect(response.status).toBe(500);
  });
});
