import { useTranslations } from 'next-intl';
import React from 'react';

import type { Job } from '@/lib/types';

interface JobMobileListProps {
  jobs: Job[];
  onRowClick: (id: string) => void;
}

export default function JobMobileList({
  jobs,
  onRowClick,
}: JobMobileListProps) {
  const t = useTranslations('HomePage');
  const tStatus = useTranslations('JobStatus');

  return (
    <div className="grid grid-cols-1 gap-4 p-4 md:hidden">
      {jobs.map((job) => (
        <div
          key={job.id}
          onClick={(e) => {
            const target = e.target as HTMLElement;
            if (target.closest('a') || target.closest('button')) return;
            onRowClick(job.id);
          }}
          className="bg-background border-border relative cursor-pointer rounded-lg border p-4 shadow-sm transition-transform active:scale-[0.98]"
        >
          <div className="mb-2 flex items-start justify-between">
            <div>
              <h3 className="text-foreground font-semibold">{job.role}</h3>
              <p className="text-muted-foreground text-sm">{job.company}</p>
            </div>
            <span
              className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${
                job.status === 'Interviewing'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                  : job.status === 'Waiting'
                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                    : job.status === 'No hire'
                      ? 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                      : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
              }`}
            >
              {tStatus(job.status)}
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div className="text-muted-foreground text-xs">
              <span className="mb-1 block">
                {t('table.stage')}:{' '}
                <span className="text-foreground font-medium">{job.stage}</span>
              </span>
              <span>
                {t('table.latestEventDate')}: {job.latest_event_date}
              </span>
            </div>
            {job.link && (
              <a
                href={job.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-md border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                {t('table.link')} ↗
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
