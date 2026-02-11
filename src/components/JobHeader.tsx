import React from 'react';
import { useTranslations } from 'next-intl';
import { JOB_STATUSES, JOB_STAGES } from '@/lib/jobConstants';
import type { Job } from '@/lib/types';
import type { JobStatus, JobStage } from '@/lib/jobConstants';

interface JobHeaderProps {
    job: Job;
    onEditClick: () => void;
    onUpdateStatus: (status: JobStatus) => void;
    onUpdateStage: (stage: JobStage) => void;
}

export default function JobHeader({ job, onEditClick, onUpdateStatus, onUpdateStage }: JobHeaderProps) {
    const t = useTranslations('JobDetail');
    const tStatus = useTranslations('JobStatus');
    const tStage = useTranslations('JobStage');

    return (
        <div className="bg-white dark:bg-card dark:text-foreground rounded-xl shadow-sm border border-gray-200 dark:border-border p-6">
            <div className="flex justify-between items-start mb-2">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-foreground">{job.company}</h1>
                    <h2 className="text-lg text-gray-600 dark:text-muted-foreground font-medium">{job.role}</h2>
                </div>
                <button onClick={onEditClick} className="text-gray-400 hover:text-blue-600 p-2">
                    {t('edit')}
                </button>
            </div>
            <div className="mb-6">
                {job.link && (
                    <a href={job.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline text-sm block">{t('jobAdvertisement')}</a>
                )}
                <span className="text-sm text-gray-400 block mt-1">{t('applied', { date: job.date_applied })}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-gray-50 dark:bg-muted/50 p-4 rounded-lg border border-gray-100 dark:border-border">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{t('status')}</label>
                    <select
                        value={job.status}
                        onChange={(e) => onUpdateStatus(e.target.value as JobStatus)}
                        className="w-full bg-white dark:bg-card border border-gray-300 dark:border-border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        {JOB_STATUSES.map(s => (
                            <option key={s} value={s}>{tStatus(s)}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{t('stage')}</label>
                    <select
                        value={job.stage}
                        onChange={(e) => onUpdateStage(e.target.value as JobStage)}
                        className="w-full bg-white dark:bg-card border border-gray-300 dark:border-border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        {JOB_STAGES.map(s => (
                            <option key={s} value={s}>{tStage(s)}</option>
                        ))}
                    </select>
                </div>
            </div>
        </div>
    );
}
