import { useTranslations } from 'next-intl';
import React from 'react';

interface JobEditFormProps {
  editForm: {
    company: string;
    role: string;
    link: string;
    date_applied: string;
    description: string;
  };
  isSubmitting: boolean;
  onSave: () => void;
  onCancel: () => void;
  onChange: (field: string, value: string) => void;
}

export default function JobEditForm({
  editForm,
  isSubmitting,
  onSave,
  onCancel,
  onChange,
}: JobEditFormProps) {
  const t = useTranslations('JobDetail');

  return (
    <div className="dark:bg-card dark:text-foreground dark:border-border mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase">
              {t('company')}
            </label>
            <input
              className="w-full rounded border border-gray-300 bg-white p-2 dark:border-gray-700 dark:bg-gray-800"
              value={editForm.company}
              onChange={(e) => onChange('company', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase">
              {t('date')}
            </label>
            <input
              type="date"
              className="w-full rounded border border-gray-300 bg-white p-2 dark:border-gray-700 dark:bg-gray-800"
              value={editForm.date_applied}
              onChange={(e) => onChange('date_applied', e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase">
            {t('role')}
          </label>
          <input
            className="w-full rounded border border-gray-300 bg-white p-2 dark:border-gray-700 dark:bg-gray-800"
            value={editForm.role}
            onChange={(e) => onChange('role', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase">
            {t('link')}
          </label>
          <input
            className="w-full rounded border border-gray-300 bg-white p-2 dark:border-gray-700 dark:bg-gray-800"
            value={editForm.link}
            onChange={(e) => onChange('link', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase">
            {t('description')}
          </label>
          <textarea
            className="w-full rounded border border-gray-300 bg-white p-2 font-mono text-xs dark:border-gray-700 dark:bg-gray-800"
            rows={6}
            value={editForm.description}
            onChange={(e) => onChange('description', e.target.value)}
          />
        </div>
        <div className="flex gap-2 pt-2">
          <button
            onClick={onSave}
            disabled={isSubmitting}
            className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            {t('save')}
          </button>
          <button
            onClick={onCancel}
            className="rounded bg-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-300"
          >
            {t('cancel')}
          </button>
        </div>
      </div>
    </div>
  );
}
