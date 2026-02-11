import React from 'react';
import { useTranslations } from 'next-intl';
import type { Job } from '@/lib/types';

interface JobMobileListProps {
    jobs: Job[];
    onRowClick: (id: string) => void;
}

export default function JobMobileList({ jobs, onRowClick }: JobMobileListProps) {
    const t = useTranslations('HomePage');
    const tStatus = useTranslations('JobStatus');

    return (
        <div className="grid grid-cols-1 gap-4 md:hidden p-4">
            {jobs.map((job) => (
                <div
                    key={job.id}
                    onClick={(e) => {
                        const target = e.target as HTMLElement;
                        if (target.closest('a') || target.closest('button')) return;
                        onRowClick(job.id);
                    }}
                    className="bg-background border border-border rounded-lg p-4 shadow-sm active:scale-[0.98] transition-transform cursor-pointer relative"
                >
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <h3 className="font-semibold text-foreground">{job.role}</h3>
                            <p className="text-sm text-muted-foreground">{job.company}</p>
                        </div>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium
                            ${job.status === 'Interviewing' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' :
                                job.status === 'Waiting' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300' :
                                    job.status === 'No hire' ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400' :
                                        'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'}`}>
                            {tStatus(job.status)}
                        </span>
                    </div>
                    <div className="flex justify-between items-end mt-4">
                        <div className="text-xs text-muted-foreground">
                            <span className="block mb-1">{t('table.stage')}: <span className="text-foreground font-medium">{job.stage}</span></span>
                            <span>{t('table.dateApplied')}: {job.date_applied}</span>
                        </div>
                        {job.link && (
                            <a
                                href={job.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center px-3 py-1.5 border border-gray-200 dark:border-gray-700 text-xs font-medium rounded-md text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700"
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
