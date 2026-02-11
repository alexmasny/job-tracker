import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import JobFilters from './JobFilters';
import type { Job } from '@/lib/types';
import type { JobStatus, JobStage } from '@/lib/jobConstants';

interface JobFilterSidebarProps {
    jobs: Job[];
    filters: {
        status: JobStatus[];
        stage: JobStage[];
        company: string[];
    };
    onFilterChange: (category: 'status' | 'stage' | 'company', value: string) => void;
    onClear: () => void;
}

export default function JobFilterSidebar({ jobs, filters, onFilterChange, onClear }: JobFilterSidebarProps) {
    const t = useTranslations('HomePage'); // Using HomePage translations for toggle text
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    return (
        <>
            {/* Mobile Filter Toggle */}
            <div className="w-full md:hidden flex justify-between items-center mb-2">
                <button
                    onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                    className="text-sm font-medium text-blue-600 flex items-center gap-2"
                >
                    <span>{isFiltersOpen ? t('hideFilters') : t('showFilters')}</span>
                    <svg className={`w-4 h-4 transition-transform ${isFiltersOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </button>
                {(filters.status.length > 0 || filters.stage.length > 0 || filters.company.length > 0) && (
                    <span className="text-xs text-muted-foreground bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                        {t('activeFilters')}
                    </span>
                )}
            </div>

            {/* Left Sidebar Filters */}
            <div className={`${isFiltersOpen ? 'block' : 'hidden'} md:block w-full md:w-auto`}>
                <JobFilters
                    jobs={jobs}
                    selectedFilters={filters}
                    onFilterChange={onFilterChange}
                    onClear={onClear}
                />
            </div>
        </>
    );
}
