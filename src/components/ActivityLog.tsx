import React from 'react';
import { useTranslations } from 'next-intl';
import type { Activity } from '@/lib/types';

interface ActivityLogProps {
    activities: Activity[];
}

export default function ActivityLog({ activities }: ActivityLogProps) {
    const t = useTranslations('JobDetail');

    return (
        <div className="bg-white dark:bg-card dark:text-foreground rounded-xl shadow-sm border border-gray-200 dark:border-border p-6">
            <h3 className="text-lg font-bold text-gray-800 dark:text-foreground mb-6">{t('activityLog')}</h3>
            <div className="relative border-l-2 border-gray-100 dark:border-border ml-3 space-y-8">
                {activities.slice().reverse().map((act: Activity) => (
                    <div key={act.id} className="relative pl-8">
                        <div className="absolute -left-2.25 top-1 w-4 h-4 bg-blue-100 dark:bg-blue-900 border-2 border-blue-500 rounded-full"></div>
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-1">
                            <span className="font-semibold text-gray-900 dark:text-foreground">{act.action}</span>
                            <span className="text-xs text-gray-500">{act.date}</span>
                        </div>
                        {act.notes && act.notes !== 'Initial entry' && (
                            <div className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-muted/50 p-3 rounded mt-1 border border-gray-100 dark:border-border whitespace-pre-wrap">{act.notes}</div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
