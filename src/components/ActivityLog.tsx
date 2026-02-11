import { useTranslations } from 'next-intl';
import React from 'react';

import type { Activity } from '@/lib/types';

interface ActivityLogProps {
  activities: Activity[];
}

export default function ActivityLog({ activities }: ActivityLogProps) {
  const t = useTranslations('JobDetail');

  return (
    <div className="dark:bg-card dark:text-foreground dark:border-border rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="dark:text-foreground mb-6 text-lg font-bold text-gray-800">
        {t('activityLog')}
      </h3>
      <div className="dark:border-border relative ml-3 space-y-8 border-l-2 border-gray-100">
        {activities
          .slice()
          .reverse()
          .map((act: Activity) => (
            <div key={act.id} className="relative pl-8">
              <div className="absolute top-1 -left-2.25 h-4 w-4 rounded-full border-2 border-blue-500 bg-blue-100 dark:bg-blue-900"></div>
              <div className="mb-1 flex flex-col sm:flex-row sm:items-baseline sm:justify-between">
                <span className="dark:text-foreground font-semibold text-gray-900">
                  {act.action}
                </span>
                <span className="text-xs text-gray-500">{act.date}</span>
              </div>
              {act.notes && act.notes !== 'Initial entry' && (
                <div className="dark:bg-muted/50 dark:border-border mt-1 rounded border border-gray-100 bg-gray-50 p-3 text-sm whitespace-pre-wrap text-gray-600 dark:text-gray-300">
                  {act.notes}
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}
