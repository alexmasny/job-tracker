/** @vitest-environment jsdom */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import JobDescription from './JobDescription';

describe('JobDescription', () => {
  it('shows noDescription when description is empty', () => {
    render(
      <JobDescription
        description=""
        isSubmitting={false}
        onSave={vi.fn(async () => undefined)}
      />
    );

    expect(screen.getByText('noDescription')).toBeTruthy();
  });

  it('opens edit mode and allows cancel to revert draft', async () => {
    const user = userEvent.setup();

    render(
      <JobDescription
        description="Initial text"
        isSubmitting={false}
        onSave={vi.fn(async () => undefined)}
      />
    );

    await user.click(screen.getByRole('button', { name: 'edit' }));

    const textarea = screen.getByDisplayValue('Initial text');
    await user.clear(textarea);
    await user.type(textarea, 'Changed text');

    await user.click(screen.getByRole('button', { name: 'cancel' }));

    expect(screen.getByText('Initial text')).toBeTruthy();
  });

  it('calls onSave with current draft', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn(async () => undefined);

    render(
      <JobDescription
        description="Initial text"
        isSubmitting={false}
        onSave={onSave}
      />
    );

    await user.click(screen.getByRole('button', { name: 'edit' }));

    const textarea = screen.getByDisplayValue('Initial text');
    await user.clear(textarea);
    await user.type(textarea, 'Updated description');

    await user.click(screen.getByRole('button', { name: 'save' }));

    expect(onSave).toHaveBeenCalledWith('Updated description');
  });

  it('disables save while submitting', async () => {
    const user = userEvent.setup();

    render(
      <JobDescription
        description="Initial text"
        isSubmitting={true}
        onSave={vi.fn(async () => undefined)}
      />
    );

    await user.click(screen.getByRole('button', { name: 'edit' }));

    expect(
      screen.getByRole('button', { name: 'adding' }).hasAttribute('disabled')
    ).toBe(true);
  });
});
