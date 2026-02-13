/** @vitest-environment jsdom */
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { Activity } from '@/lib/types';

import ActivityLog from './ActivityLog';

function buildActivity(overrides: Partial<Activity>): Activity {
  return {
    id: 'act-1',
    job_id: 'job-1',
    date: '01.01.2026',
    action: 'Action',
    notes: '',
    ...overrides,
  };
}

describe('ActivityLog', () => {
  it('renders activities in reverse order', () => {
    const activities = [
      buildActivity({ id: 'act-1', action: 'First action' }),
      buildActivity({ id: 'act-2', action: 'Second action' }),
    ];

    const { container } = render(
      <ActivityLog
        activities={activities}
        isSubmitting={false}
        onSaveActivity={vi.fn(async () => undefined)}
      />
    );

    const content = container.textContent || '';
    expect(content.indexOf('Second action')).toBeLessThan(
      content.indexOf('First action')
    );
  });

  it('opens edit mode with prefilled values and saves normalized date', async () => {
    const user = userEvent.setup();
    const onSaveActivity = vi.fn(async () => undefined);

    render(
      <ActivityLog
        activities={[
          buildActivity({
            id: 'act-99',
            date: '13.2.2026',
            action: 'Interview',
            notes: 'Old note',
          }),
        ]}
        isSubmitting={false}
        onSaveActivity={onSaveActivity}
      />
    );

    await user.click(screen.getByRole('button', { name: 'edit' }));

    const dateInput = screen.getByDisplayValue('2026-02-13');
    const actionInput = screen.getByDisplayValue('Interview');
    const notesInput = screen.getByDisplayValue('Old note');

    expect(dateInput).toBeTruthy();
    expect(actionInput).toBeTruthy();
    expect(notesInput).toBeTruthy();

    fireEvent.change(dateInput, {
      target: { value: '2026-02-05' },
    });
    await user.clear(actionInput);
    await user.type(actionInput, 'Follow up');
    await user.clear(notesInput);
    await user.type(notesInput, 'New note');

    await user.click(screen.getByRole('button', { name: 'save' }));

    expect(onSaveActivity).toHaveBeenCalledWith('act-99', {
      date: '05.02.2026',
      action: 'Follow up',
      notes: 'New note',
    });
  });

  it('disables save when action is empty', async () => {
    const user = userEvent.setup();

    render(
      <ActivityLog
        activities={[buildActivity({ id: 'act-1', action: 'Interview' })]}
        isSubmitting={false}
        onSaveActivity={vi.fn(async () => undefined)}
      />
    );

    await user.click(screen.getByRole('button', { name: 'edit' }));
    const actionInput = screen.getByDisplayValue('Interview');
    await user.clear(actionInput);

    expect(
      screen.getByRole('button', { name: 'save' }).hasAttribute('disabled')
    ).toBe(true);
  });

  it('disables save while submitting', async () => {
    const user = userEvent.setup();

    render(
      <ActivityLog
        activities={[buildActivity({ id: 'act-1', action: 'Interview' })]}
        isSubmitting={true}
        onSaveActivity={vi.fn(async () => undefined)}
      />
    );

    await user.click(screen.getByRole('button', { name: 'edit' }));

    expect(
      screen.getByRole('button', { name: 'saving' }).hasAttribute('disabled')
    ).toBe(true);
  });
});
