'use client';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import LanguageSwitcher from '@/components/LanguageSwitcher';
import AddJobModal from '@/components/AddJobModal';
import { useJobs } from '@/hooks/useJobs';
import JobTable from '@/components/JobTable';
import JobMobileList from '@/components/JobMobileList';
import JobFilterSidebar from '@/components/JobFilterSidebar';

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
        refreshJobs
    } = useJobs();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const router = useRouter();
    const locale = useLocale();

    return (
        <main className="min-h-screen bg-background text-foreground flex flex-col">
            {/* Navbar */}
            <header className="bg-card border-b border-border px-8 py-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-bold text-foreground">{t('title')}</h1>
                    <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs font-semibold px-2.5 py-0.5 rounded">
                        {t('results', { count: filteredJobs.length })}
                    </span>
                </div>
                <div className="flex items-center gap-3">
                    <LanguageSwitcher />
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition shadow-sm flex items-center gap-2"
                    >
                        <span>+</span> <span className="hidden sm:inline">{t('addApplication')}</span>
                        <span className="sm:hidden">{t('add')}</span>
                    </button>
                </div>
            </header>

            <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 flex flex-col md:flex-row gap-6 md:gap-8 items-start">

                {/* Sidebar with Filters and Mobile Toggle */}
                <JobFilterSidebar
                    jobs={jobs}
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onClear={clearFilters}
                />

                {/* Main Content Table */}
                <div className="flex-1 bg-card shadow-sm rounded-lg border border-border overflow-hidden">
                    {loading ? (
                        <div className="p-12 text-center text-gray-500">{t('loading')}</div>
                    ) : filteredJobs.length === 0 ? (
                        <div className="p-12 text-center text-gray-500">
                            {t('noJobs')}
                            <button onClick={clearFilters}
                                className="text-blue-600 hover:underline ml-1">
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
        </main >
    );
}
