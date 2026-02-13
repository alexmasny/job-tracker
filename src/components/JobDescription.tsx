import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';

interface JobDescriptionProps {
  description: string;
  isSubmitting: boolean;
  onSave: (description: string) => Promise<void>;
}

export default function JobDescription({
  description,
  isSubmitting,
  onSave,
}: JobDescriptionProps) {
  const t = useTranslations('JobDetail');
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(description);

  useEffect(() => {
    setDraft(description);
  }, [description]);

  const handleCancel = () => {
    setDraft(description);
    setIsEditing(false);
  };

  const handleSave = async () => {
    await onSave(draft);
    setIsEditing(false);
  };

  return (
    <div className="dark:bg-card dark:text-foreground dark:border-border mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="dark:text-foreground text-lg font-bold text-gray-800">
          {t('jobDescription')}
        </h3>
        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="rounded-md border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            {t('edit')}
          </button>
        ) : null}
      </div>

      {!isEditing ? (
        description ? (
          <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed text-gray-700 dark:text-gray-300">
            <ReactMarkdown>{description}</ReactMarkdown>
          </div>
        ) : (
          <p className="text-sm text-gray-500">{t('noDescription')}</p>
        )
      ) : (
        <div className="space-y-3">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={10}
            className="w-full rounded-lg border border-gray-300 p-3 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSubmitting}
              className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? t('adding') : t('save')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
