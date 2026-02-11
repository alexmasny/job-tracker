'use client';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import AddJobModal from '@/components/AddJobModal';
import JobFilterSidebar from '@/components/JobFilterSidebar';
import JobMobileList from '@/components/JobMobileList';
import JobTable from '@/components/JobTable';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useJobs } from '@/hooks/useJobs';

export default function Home() {
  const t = useTranslations('HomePage');
  const {
    jobs, // Raw jobs if needed for counts in sidebar
    filteredJobs,
    loading,
    filters,
    sorting,
    setSorting,
    handleFilterChange,
    clearFilters,
    refreshJobs,
  } = useJobs();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();
  const locale = useLocale();

  return (
    <main className="bg-background text-foreground flex min-h-screen flex-col">
      {/* Navbar */}
      <header className="bg-card border-border sticky top-0 z-10 flex items-center justify-between border-b px-8 py-4">
        <div className="flex items-center gap-4">
          <h1 className="text-foreground text-2xl font-bold">{t('title')}</h1>
          <span className="rounded bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
            {t('results', { count: filteredJobs.length })}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            <span>+</span>{' '}
            <span className="hidden sm:inline">{t('addApplication')}</span>
            <span className="sm:hidden">{t('add')}</span>
          </button>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-start gap-6 p-4 md:flex-row md:gap-8 md:p-8">
        {/* Sidebar with Filters and Mobile Toggle */}
        <JobFilterSidebar
          jobs={jobs}
          filters={filters}
          onFilterChange={handleFilterChange}
          onClear={clearFilters}
        />

        {/* Main Content Table */}
        <div className="bg-card border-border flex-1 overflow-hidden rounded-lg border shadow-sm">
          {loading ? (
            <div className="p-12 text-center text-gray-500">{t('loading')}</div>
          ) : filteredJobs.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              {t('noJobs')}
              <button
                onClick={clearFilters}
                className="ml-1 text-blue-600 hover:underline"
              >
                {t('clearFilters')}
              </button>
            </div>
          ) : (
            <div>
              {/* Mobile Card View */}
              <JobMobileList
                jobs={filteredJobs}
                onRowClick={(id) => router.push(`/${locale}/jobs/${id}`)}
              />

              {/* Desktop Table View */}
              <JobTable
                jobs={filteredJobs}
                sorting={sorting}
                onSortingChange={setSorting}
                onRowClick={(id) => router.push(`/${locale}/jobs/${id}`)}
              />
            </div>
          )}
        </div>
      </div>

      <AddJobModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          refreshJobs();
          // We might want to reset filters here or keep them as is.
          // Previous behavior was resetting status to 'Waiting'.
          // You can add that logic back if needed, but keeping user context is often better.
          // If you strictly want previous behavior, create a `resetFiltersToDefault` in useJobs.
        }}
      />
    </main>
  );
}
