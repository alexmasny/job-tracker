import { useTranslations } from 'next-intl';
import React, { useState } from 'react';

import type { JobStage, JobStatus } from '@/lib/jobConstants';
import type { Job } from '@/lib/types';

import JobFilters from './JobFilters';

interface JobFilterSidebarProps {
  jobs: Job[];
  filters: {
    status: JobStatus[];
    stage: JobStage[];
    company: string[];
  };
  onFilterChange: (
    category: 'status' | 'stage' | 'company',
    value: string
  ) => void;
  onClear: () => void;
}

export default function JobFilterSidebar({
  jobs,
  filters,
  onFilterChange,
  onClear,
}: JobFilterSidebarProps) {
  const t = useTranslations('HomePage'); // Using HomePage translations for toggle text
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  return (
    <>
      {/* Mobile Filter Toggle */}
      <div className="mb-2 flex w-full items-center justify-between md:hidden">
        <button
          onClick={() => setIsFiltersOpen(!isFiltersOpen)}
          className="flex items-center gap-2 text-sm font-medium text-blue-600"
        >
          <span>{isFiltersOpen ? t('hideFilters') : t('showFilters')}</span>
          <svg
            className={`h-4 w-4 transition-transform ${isFiltersOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>
        {(filters.status.length > 0 ||
          filters.stage.length > 0 ||
          filters.company.length > 0) && (
          <span className="text-muted-foreground rounded bg-gray-100 px-2 py-1 text-xs dark:bg-gray-800">
            {t('activeFilters')}
          </span>
        )}
      </div>

      {/* Left Sidebar Filters */}
      <div
        className={`${isFiltersOpen ? 'block' : 'hidden'} w-full md:block md:w-auto`}
      >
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
