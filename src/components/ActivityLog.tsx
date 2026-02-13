import { useTranslations } from 'next-intl';
import React, { useMemo, useState } from 'react';

import { toGermanDateFromIso, toInputDate } from '@/lib/dateUtils';
import type { Activity } from '@/lib/types';

interface ActivityLogProps {
  activities: Activity[];
  isSubmitting: boolean;
  onSaveActivity: (activityId: string, values: {
    date: string;
    action: string;
    notes: string;
  }) => Promise<void>;
}

export default function ActivityLog({
  activities,
  isSubmitting,
  onSaveActivity,
}: ActivityLogProps) {
  const t = useTranslations('JobDetail');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState({
    date: '',
    action: '',
    notes: '',
  });

  const sortedActivities = useMemo(() => activities.slice().reverse(), [activities]);

  const startEditing = (activity: Activity) => {
    setEditingId(activity.id);
    setDraft({
      date: toInputDate(activity.date),
      action: activity.action,
      notes: activity.notes,
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setDraft({ date: '', action: '', notes: '' });
  };

  const handleSave = async () => {
    if (!editingId) return;

    await onSaveActivity(editingId, {
      date: toGermanDateFromIso(draft.date) || draft.date,
      action: draft.action,
      notes: draft.notes,
    });

    cancelEditing();
  };

  return (
    <div className="dark:bg-card dark:text-foreground dark:border-border rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="dark:text-foreground mb-6 text-lg font-bold text-gray-800">
        {t('activityLog')}
      </h3>
      <div className="dark:border-border relative ml-3 space-y-8 border-l-2 border-gray-100">
        {sortedActivities.map((act: Activity) => (
            <div key={act.id} className="relative pl-8">
              <div className="absolute top-1 -left-2.25 h-4 w-4 rounded-full border-2 border-blue-500 bg-blue-100 dark:bg-blue-900"></div>
              <div className="mb-1 flex flex-col sm:flex-row sm:items-baseline sm:justify-between">
                {editingId === act.id ? (
                  <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="date"
                      value={draft.date}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, date: e.target.value }))
                      }
                      className="rounded-md border border-gray-300 px-2 py-1 text-xs dark:border-gray-700 dark:bg-gray-800"
                    />
                    <input
                      type="text"
                      value={draft.action}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, action: e.target.value }))
                      }
                      className="rounded-md border border-gray-300 px-2 py-1 text-xs dark:border-gray-700 dark:bg-gray-800"
                    />
                  </div>
                ) : (
                  <>
                    <span className="dark:text-foreground font-semibold text-gray-900">
                      {act.action}
                    </span>
                    <span className="text-xs text-gray-500">{act.date}</span>
                  </>
                )}
              </div>
              {editingId === act.id ? (
                <div className="space-y-2">
                  <textarea
                    value={draft.notes}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, notes: e.target.value }))
                    }
                    rows={3}
                    className="w-full rounded-md border border-gray-300 p-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={cancelEditing}
                      className="rounded-md border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                    >
                      {t('cancel')}
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={isSubmitting || !draft.action.trim()}
                      className="rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting ? t('saving') : t('save')}
                    </button>
                  </div>
                </div>
              ) : act.notes && act.notes !== 'Initial entry' ? (
                <div className="dark:bg-muted/50 dark:border-border mt-1 rounded border border-gray-100 bg-gray-50 p-3 text-sm whitespace-pre-wrap text-gray-600 dark:text-gray-300">
                  {act.notes}
                </div>
              ) : null}
              {editingId !== act.id && (
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => startEditing(act)}
                    className="text-xs font-medium text-blue-600 transition hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    {t('edit')}
                  </button>
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}
