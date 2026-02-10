// src/components/JobFilters.tsx
import React from 'react';
import { useTranslations } from 'next-intl';
import { JOB_STATUSES } from '@/lib/jobConstants';
import type { JobStage, JobStatus } from '@/lib/jobConstants';
import type { Job } from '@/lib/types';

interface FilterProps {
    jobs: Job[];
    selectedFilters: {
        status: JobStatus[];
        stage: JobStage[];
        company: string[];
    };
    onFilterChange: (category: 'status' | 'stage' | 'company', value: string) => void;
    onClear: () => void;
}

export default function JobFilters({ jobs, selectedFilters, onFilterChange, onClear }: FilterProps) {
    const t = useTranslations('Filters');
    const tStatus = useTranslations('JobStatus');
    const tStage = useTranslations('JobStage');

    // Extract unique values for dynamic filters
    const uniqueStatuses = Array.from(new Set(jobs.map(j => j.status))).sort();
    const uniqueStages = Array.from(new Set(jobs.map(j => j.stage))).sort();
    // For companies, we might have too many, so we limit or just show top 5 + search in future
    // For now, let's show all but sorted
    const uniqueCompanies = Array.from(new Set(jobs.map(j => j.company))).sort();

    // Define logical order for Status if possible, otherwise alphabetical
    const statusOrder = JOB_STATUSES;

    // Sort statuses based on the priority list above
    const sortedStatuses = uniqueStatuses.sort((a, b) => {
        const idxA = statusOrder.indexOf(a as JobStatus);
        const idxB = statusOrder.indexOf(b as JobStatus);
        if (idxA === -1 && idxB === -1) return a.localeCompare(b);
        if (idxA === -1) return 1;
        if (idxB === -1) return -1;
        return idxA - idxB;
    });

    return (
        <div className="w-full md:w-64 flex-shrink-0 md:pr-6 md:border-r border-border mb-6 md:mb-0">
            <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold text-foreground">{t('title')}</h2>
                {(selectedFilters.status.length > 0 || selectedFilters.stage.length > 0 || selectedFilters.company.length > 0) && (
                    <button onClick={onClear} className="text-xs text-blue-600 hover:underline">
                        {t('clearAll')}
                    </button>
                )}
            </div>

            {/* Status Filter */}
            <div className="mb-6">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{t('status')}</h3>
                <div className="space-y-2">
                    {sortedStatuses.map(status => (
                        <label key={status} className="flex items-center space-x-2 cursor-pointer group">
                            <input
                                type="checkbox"
                                className="rounded border-border bg-card text-blue-600 focus:ring-blue-500"
                                checked={selectedFilters.status.includes(status)}
                                onChange={() => onFilterChange('status', status)}
                            />
                            <span className={`text-sm ${selectedFilters.status.includes(status) ? 'font-medium text-blue-700 dark:text-blue-400' : 'text-muted-foreground group-hover:text-foreground'}`}>
                                {tStatus(status)}
                            </span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Stage Filter */}
            <div className="mb-6">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{t('whereItStopped')}</h3>
                <div className="flex flex-wrap gap-2">
                    {uniqueStages.map(stage => (
                        <button
                            key={stage}
                            onClick={() => onFilterChange('stage', stage)}
                            className={`px-2 py-1 text-xs rounded-full border transition-colors
                ${selectedFilters.stage.includes(stage)
                                    ? 'bg-blue-100 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 font-medium'
                                    : 'bg-card border-border text-muted-foreground hover:border-gray-300 dark:hover:border-gray-600'}`}
                        >
                            {tStage(stage)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Company Filter (Optional: Collapsible in future) */}
            <div className="mb-6">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{t('company')}</h3>
                <div className="max-h-48 overflow-y-auto space-y-1 custom-scrollbar">
                    {uniqueCompanies.map(company => (
                        <label key={company} className="flex items-center space-x-2 cursor-pointer">
                            <input
                                type="checkbox"
                                className="rounded border-border bg-card text-blue-600 focus:ring-blue-500"
                                checked={selectedFilters.company.includes(company)}
                                onChange={() => onFilterChange('company', company)}
                            />
                            <span className="text-sm text-muted-foreground truncate" title={company}>{company}</span>
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
}
