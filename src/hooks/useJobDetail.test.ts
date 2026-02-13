/** @vitest-environment jsdom */
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useJobDetail } from './useJobDetail';

function createJsonResponse(data: unknown) {
  return {
    json: async () => data,
  } as Response;
}

function createApiJob(overrides: Record<string, unknown> = {}) {
  return {
    id: 'job-1',
    company: 'Acme',
    role: 'Engineer',
    status: 'Waiting',
    stage: 'CV',
    link: '',
    date_applied: '13.2.2026',
    latest_event_date: '13.2.2026',
    notes: '',
    description: 'old description',
    activities: [],
    ...overrides,
  };
}

describe('useJobDetail', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fills editForm.date_applied from DE format using toInputDate', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createJsonResponse({
        success: true,
        data: createApiJob(),
      })
    );

    const { result } = renderHook(() => useJobDetail('job-1'));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.editForm.date_applied).toBe('2026-02-13');
  });

  it('submits ADD_ACTIVITY with normalized date', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (_input, init) => {
        if (!init || init.method === 'GET') {
          return createJsonResponse({
            success: true,
            data: createApiJob(),
          });
        }

        return createJsonResponse({ success: true });
      });

    const { result } = renderHook(() => useJobDetail('job-1'));
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      result.current.form.setFieldValue('date', '2026-2-5');
      result.current.form.setFieldValue('action', 'Interview');
      result.current.form.setFieldValue('notes', 'Scheduled');
      await result.current.form.handleSubmit();
    });

    const patchCall = fetchMock.mock.calls.find(
      (call) => call[1] && (call[1] as RequestInit).method === 'PATCH'
    );

    expect(patchCall).toBeDefined();
    const body = JSON.parse((patchCall?.[1] as RequestInit).body as string);
    expect(body).toEqual(
      expect.objectContaining({
        type: 'ADD_ACTIVITY',
        date: '05.02.2026',
        action: 'Interview',
        notes: 'Scheduled',
      })
    );
  });

  it('updateActivity sends UPDATE_ACTIVITY payload with normalized date', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (_input, init) => {
        if (!init || init.method === 'GET') {
          return createJsonResponse({
            success: true,
            data: createApiJob(),
          });
        }

        return createJsonResponse({ success: true });
      });

    const { result } = renderHook(() => useJobDetail('job-1'));
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.updateActivity('act-1', {
        date: '2026-2-5',
        action: 'Follow up',
        notes: 'ping',
      });
    });

    const patchCall = fetchMock.mock.calls.find((call) => {
      const init = call[1] as RequestInit | undefined;
      return init?.method === 'PATCH' && String(init.body).includes('UPDATE_ACTIVITY');
    });

    expect(patchCall).toBeDefined();
    const body = JSON.parse((patchCall?.[1] as RequestInit).body as string);
    expect(body).toEqual({
      type: 'UPDATE_ACTIVITY',
      activityId: 'act-1',
      date: '05.02.2026',
      action: 'Follow up',
      notes: 'ping',
    });
  });

  it('saveDescription sends UPDATE_JOB payload with description', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (_input, init) => {
        if (!init || init.method === 'GET') {
          return createJsonResponse({
            success: true,
            data: createApiJob(),
          });
        }

        return createJsonResponse({ success: true });
      });

    const { result } = renderHook(() => useJobDetail('job-1'));
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.saveDescription('updated description');
    });

    const patchCall = fetchMock.mock.calls.find((call) => {
      const init = call[1] as RequestInit | undefined;
      return init?.method === 'PATCH' && String(init.body).includes('updated description');
    });

    expect(patchCall).toBeDefined();
    const body = JSON.parse((patchCall?.[1] as RequestInit).body as string);
    expect(body).toEqual({
      type: 'UPDATE_JOB',
      description: 'updated description',
    });
  });
});
