// src/components/AddJobModal.tsx
import { useForm } from '@tanstack/react-form';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';

interface AddJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddJobModal({
  isOpen,
  onClose,
  onSuccess,
}: AddJobModalProps) {
  const t = useTranslations('AddJobModal');
  const [loading, setLoading] = useState(false);

  const form = useForm({
    defaultValues: {
      date: new Date().toISOString().split('T')[0], // Default to today
      company: '',
      role: '',
      link: '',
      notes: '',
      status: 'Waiting',
      description: '',
    },
    onSubmit: async ({ value }) => {
      setLoading(true);

      try {
        const res = await fetch('/api/jobs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(value),
        });

        if (res.ok) {
          form.reset();
          onSuccess();
          onClose();
        } else {
          alert('Error adding job');
        }
      } catch (error) {
        console.error(error);
        alert('Error adding job');
      } finally {
        setLoading(false);
      }
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="bg-card text-foreground border-border relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border p-6 shadow-xl">
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground absolute top-4 right-4"
        >
          ✕
        </button>

        <h2 className="mb-4 text-xl font-bold">{t('title')}</h2>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="space-y-4"
        >
          {/* 1. DATE FIELD */}
          <div>
            <form.Field
              name="date"
              children={(field) => (
                <>
                  <label className="text-muted-foreground mb-1 block text-sm font-medium">
                    {t('dateApplied')}
                  </label>
                  <input
                    type="date"
                    required
                    className="bg-background border-border text-foreground w-full rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                </>
              )}
            />
          </div>

          {/* 2. ROLE / POSITION (Moved up) */}
          <div>
            <form.Field
              name="role"
              children={(field) => (
                <>
                  <label className="text-muted-foreground mb-1 block text-sm font-medium">
                    {t('role')}
                  </label>
                  <input
                    required
                    className="bg-background border-border text-foreground w-full rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="e.g. Frontend Engineer"
                  />
                </>
              )}
            />
          </div>

          {/* 3. COMPANY NAME */}
          <div>
            <form.Field
              name="company"
              children={(field) => (
                <>
                  <label className="text-muted-foreground mb-1 block text-sm font-medium">
                    {t('company')}
                  </label>
                  <input
                    required
                    className="bg-background border-border text-foreground w-full rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="e.g. Google"
                  />
                </>
              )}
            />
          </div>

          {/* 4. LINK */}
          <div>
            <form.Field
              name="link"
              children={(field) => (
                <>
                  <label className="text-muted-foreground mb-1 block text-sm font-medium">
                    {t('link')}
                  </label>
                  <input
                    type="url"
                    className="bg-background border-border text-foreground w-full rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="https://..."
                  />
                </>
              )}
            />
          </div>

          {/* 5. DESCRIPTION */}
          <div>
            <form.Field
              name="description"
              children={(field) => (
                <>
                  <label className="text-muted-foreground mb-1 block text-sm font-medium">
                    Job Description{' '}
                    <span className="text-muted-foreground text-xs">
                      (Markdown supported)
                    </span>
                  </label>
                  <textarea
                    className="bg-background border-border text-foreground w-full rounded border px-3 py-2 font-mono text-xs outline-none focus:ring-2 focus:ring-blue-500"
                    rows={5}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="## Responsibilities..."
                  />
                </>
              )}
            />
          </div>

          {/* 6. NOTES */}
          <div>
            <form.Field
              name="notes"
              children={(field) => (
                <>
                  <label className="text-muted-foreground mb-1 block text-sm font-medium">
                    {t('notes')}
                  </label>
                  <textarea
                    className="bg-background border-border text-foreground w-full rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Referral, salary range, tech stack..."
                  />
                </>
              )}
            />
          </div>

          {/* 7. STATUS SELECTOR (At the end) */}
          <div>
            <form.Field
              name="status"
              children={(field) => (
                <>
                  <label className="text-muted-foreground mb-1 block text-sm font-medium">
                    {t('status')}
                  </label>
                  <div className="flex gap-4">
                    <label className="flex cursor-pointer items-center">
                      <input
                        type="radio"
                        name="status"
                        className="mr-2"
                        checked={field.state.value === 'Waiting'}
                        onChange={() => field.handleChange('Waiting')}
                      />
                      <span className="rounded bg-yellow-100 px-2 py-0.5 text-sm text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
                        Waiting (Applied)
                      </span>
                    </label>
                    <label className="flex cursor-pointer items-center">
                      <input
                        type="radio"
                        name="status"
                        className="mr-2"
                        checked={field.state.value === 'Planned'}
                        onChange={() => field.handleChange('Planned')}
                      />
                      <span className="rounded bg-purple-100 px-2 py-0.5 text-sm text-purple-800 dark:bg-purple-900/30 dark:text-purple-300">
                        Planned (To do)
                      </span>
                    </label>
                  </div>
                </>
              )}
            />
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="text-muted-foreground hover:bg-muted rounded px-4 py-2"
            >
              {t('cancel')}
            </button>
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
              children={([canSubmit, isSubmitting]) => (
                <button
                  type="submit"
                  disabled={!canSubmit || loading}
                  className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? t('adding') : t('add')}
                </button>
              )}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
