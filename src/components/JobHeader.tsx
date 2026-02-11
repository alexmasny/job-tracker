import { useTranslations } from 'next-intl';
import React from 'react';

import type { JobStage, JobStatus } from '@/lib/jobConstants';
import { JOB_STAGES, JOB_STATUSES } from '@/lib/jobConstants';
import type { Job } from '@/lib/types';

interface JobHeaderProps {
  job: Job;
  onEditClick: () => void;
  onUpdateStatus: (status: JobStatus) => void;
  onUpdateStage: (stage: JobStage) => void;
}

export default function JobHeader({
  job,
  onEditClick,
  onUpdateStatus,
  onUpdateStage,
}: JobHeaderProps) {
  const t = useTranslations('JobDetail');
  const tStatus = useTranslations('JobStatus');
  const tStage = useTranslations('JobStage');

  return (
    <div className="dark:bg-card dark:text-foreground dark:border-border rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-2 flex items-start justify-between">
        <div>
          <h1 className="dark:text-foreground text-3xl font-bold text-gray-900">
            {job.company}
          </h1>
          <h2 className="dark:text-muted-foreground text-lg font-medium text-gray-600">
            {job.role}
          </h2>
        </div>
        <button
          onClick={onEditClick}
          className="p-2 text-gray-400 hover:text-blue-600"
        >
          {t('edit')}
        </button>
      </div>
      <div className="mb-6">
        {job.link && (
          <a
            href={job.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm text-blue-600 hover:underline dark:text-blue-400"
          >
            {t('jobAdvertisement')}
          </a>
        )}
        <span className="mt-1 block text-sm text-gray-400">
          {t('applied', { date: job.date_applied })}
        </span>
      </div>

      <div className="dark:bg-muted/50 dark:border-border grid grid-cols-2 gap-4 rounded-lg border border-gray-100 bg-gray-50 p-4">
        <div>
          <label className="mb-1 block text-xs font-bold tracking-wider text-gray-500 uppercase">
            {t('status')}
          </label>
          <select
            value={job.status}
            onChange={(e) => onUpdateStatus(e.target.value as JobStatus)}
            className="dark:bg-card dark:border-border w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          >
            {JOB_STATUSES.map((s) => (
              <option key={s} value={s}>
                {tStatus(s)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold tracking-wider text-gray-500 uppercase">
            {t('stage')}
          </label>
          <select
            value={job.stage}
            onChange={(e) => onUpdateStage(e.target.value as JobStage)}
            className="dark:bg-card dark:border-border w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          >
            {JOB_STAGES.map((s) => (
              <option key={s} value={s}>
                {tStage(s)}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
