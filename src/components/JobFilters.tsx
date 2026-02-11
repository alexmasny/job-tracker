// src/components/JobFilters.tsx
import { useTranslations } from 'next-intl';
import React from 'react';

import type { JobStage, JobStatus } from '@/lib/jobConstants';
import { JOB_STATUSES } from '@/lib/jobConstants';
import type { Job } from '@/lib/types';

interface FilterProps {
  jobs: Job[];
  selectedFilters: {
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

export default function JobFilters({
  jobs,
  selectedFilters,
  onFilterChange,
  onClear,
}: FilterProps) {
  const t = useTranslations('Filters');
  const tStatus = useTranslations('JobStatus');
  const tStage = useTranslations('JobStage');

  // Extract unique values for dynamic filters
  const uniqueStatuses = Array.from(new Set(jobs.map((j) => j.status))).sort();
  const uniqueStages = Array.from(new Set(jobs.map((j) => j.stage))).sort();
  // For companies, we might have too many, so we limit or just show top 5 + search in future
  // For now, let's show all but sorted
  const uniqueCompanies = Array.from(
    new Set(jobs.map((j) => j.company))
  ).sort();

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
    <div className="border-border mb-6 w-full flex-shrink-0 md:mb-0 md:w-64 md:border-r md:pr-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-foreground font-bold">{t('title')}</h2>
        {(selectedFilters.status.length > 0 ||
          selectedFilters.stage.length > 0 ||
          selectedFilters.company.length > 0) && (
          <button
            onClick={onClear}
            className="text-xs text-blue-600 hover:underline"
          >
            {t('clearAll')}
          </button>
        )}
      </div>

      {/* Status Filter */}
      <div className="mb-6">
        <h3 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wider uppercase">
          {t('status')}
        </h3>
        <div className="space-y-2">
          {sortedStatuses.map((status) => (
            <label
              key={status}
              className="group flex cursor-pointer items-center space-x-2"
            >
              <input
                type="checkbox"
                className="border-border bg-card rounded text-blue-600 focus:ring-blue-500"
                checked={selectedFilters.status.includes(status)}
                onChange={() => onFilterChange('status', status)}
              />
              <span
                className={`text-sm ${selectedFilters.status.includes(status) ? 'font-medium text-blue-700 dark:text-blue-400' : 'text-muted-foreground group-hover:text-foreground'}`}
              >
                {tStatus(status)}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Stage Filter */}
      <div className="mb-6">
        <h3 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wider uppercase">
          {t('whereItStopped')}
        </h3>
        <div className="flex flex-wrap gap-2">
          {uniqueStages.map((stage) => (
            <button
              key={stage}
              onClick={() => onFilterChange('stage', stage)}
              className={`rounded-full border px-2 py-1 text-xs transition-colors ${
                selectedFilters.stage.includes(stage)
                  ? 'border-blue-200 bg-blue-100 font-medium text-blue-800 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                  : 'bg-card border-border text-muted-foreground hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              {tStage(stage)}
            </button>
          ))}
        </div>
      </div>

      {/* Company Filter (Optional: Collapsible in future) */}
      <div className="mb-6">
        <h3 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wider uppercase">
          {t('company')}
        </h3>
        <div className="custom-scrollbar max-h-48 space-y-1 overflow-y-auto">
          {uniqueCompanies.map((company) => (
            <label
              key={company}
              className="flex cursor-pointer items-center space-x-2"
            >
              <input
                type="checkbox"
                className="border-border bg-card rounded text-blue-600 focus:ring-blue-500"
                checked={selectedFilters.company.includes(company)}
                onChange={() => onFilterChange('company', company)}
              />
              <span
                className="text-muted-foreground truncate text-sm"
                title={company}
              >
                {company}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
