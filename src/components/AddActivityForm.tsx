import { useTranslations } from 'next-intl';
import React, { MutableRefObject } from 'react';

import { useJobDetail } from '@/hooks/useJobDetail';
import { JOB_WORKFLOW, JobWorkflowItem } from '@/lib/jobConstants';

interface AddActivityFormProps {
  form: ReturnType<typeof useJobDetail>['form'];
  isSubmitting: boolean;
  notesInputRef: MutableRefObject<HTMLTextAreaElement | null>;
  onQuickAction: (item: JobWorkflowItem) => void;
  tStatus: (key: string) => string;
  tStage: (key: string) => string;
}

export default function AddActivityForm({
  form,
  isSubmitting,
  notesInputRef,
  onQuickAction,
  tStatus,
  tStage,
}: AddActivityFormProps) {
  const t = useTranslations('JobDetail');

  return (
    <div className="dark:bg-card dark:text-foreground dark:border-border sticky top-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="dark:text-foreground mb-4 font-bold text-gray-800">
        {t('addNewActivity')}
      </h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <div className="mb-3">
          <form.Field
            name="date"
            children={(field) => (
              <>
                <label className="mb-1 block text-xs font-medium text-gray-500">
                  {t('date')}
                </label>
                <input
                  type="date"
                  disabled={isSubmitting}
                  name={field.name}
                  value={field.state.value as string}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="dark:border-border dark:bg-background w-full rounded border border-gray-300 px-3 py-2 text-sm"
                />
              </>
            )}
          />
        </div>
        <div className="mb-3">
          <form.Field
            name="action"
            validators={{
              onChange: ({ value }: { value: string }) =>
                !value ? t('actionRequired') : undefined,
            }}
            children={(field) => (
              <>
                <label className="mb-1 block text-xs font-medium text-gray-500">
                  {t('action')}
                </label>
                <input
                  type="text"
                  required
                  disabled={isSubmitting}
                  name={field.name}
                  value={field.state.value as string}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="dark:border-border dark:bg-background w-full rounded border border-gray-300 px-3 py-2 text-sm"
                />
                {field.state.meta.errors ? (
                  <em role="alert" className="text-xs text-red-500">
                    {field.state.meta.errors.join(', ')}
                  </em>
                ) : null}
              </>
            )}
          />
        </div>
        <div className="mb-4">
          <form.Field
            name="notes"
            children={(field) => (
              <>
                <label className="mb-1 block text-xs font-medium text-gray-500">
                  {t('notes')}
                </label>
                <textarea
                  rows={3}
                  ref={notesInputRef}
                  disabled={isSubmitting}
                  name={field.name}
                  value={field.state.value as string}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="dark:border-border dark:bg-background w-full rounded border border-gray-300 px-3 py-2 text-sm"
                />
              </>
            )}
          />
        </div>
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
          children={([canSubmit, isSubmitting]) => (
            <button
              type="submit"
              disabled={!canSubmit || isSubmitting}
              className="w-full rounded bg-blue-600 py-2 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? t('adding') : t('addLogEntry')}
            </button>
          )}
        />
      </form>

      {/* QUICK ACTIONS */}
      <div className="mt-6 flex flex-col gap-2">
        {JOB_WORKFLOW.map((item) => (
          <button
            key={item.label}
            onClick={() => onQuickAction(item)}
            disabled={isSubmitting}
            className="dark:bg-muted dark:border-border group flex items-center justify-between rounded border border-gray-200 bg-gray-50 px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-blue-50 hover:text-blue-700 dark:text-gray-300 dark:hover:bg-blue-900/20 dark:hover:text-blue-300"
          >
            <span>{item.label}</span>
            {/* Hint on hover */}
            {(item.status || item.stage) && (
              <span className="text-[10px] text-gray-400 opacity-0 transition-opacity group-hover:opacity-100">
                →{' '}
                {item.status &&
                  tStatus(item.status) +
                    (item.stage ? ` / ${tStage(item.stage)}` : '')}
                {!item.status && item.stage ? `→ ${tStage(item.stage)}` : ''}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
