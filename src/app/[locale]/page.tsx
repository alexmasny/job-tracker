// src/app/page.tsx
'use client';
import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import JobFilters from '@/components/JobFilters';
import AddJobModal from '@/components/AddJobModal';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { DEFAULT_ACTIVE_STATUSES } from '@/lib/jobConstants';
import type { JobStatus, JobStage } from '@/lib/jobConstants';
import type { Job } from '@/lib/types';
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    flexRender,
    createColumnHelper,
    SortingState,
} from '@tanstack/react-table';

export default function Home() {
    const t = useTranslations('HomePage');
    const tStatus = useTranslations('JobStatus');
    const router = useRouter();
    const locale = useLocale();
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    // Sorting State
    const [sorting, setSorting] = useState<SortingState>([{ id: 'status', desc: false }]);

    // Filter State
    // Default: 'Waiting' is selected, so the user sees active tasks first.
    const [filters, setFilters] = useState<{
        status: JobStatus[];
        stage: JobStage[];
        company: string[];
    }>({
        status: [...DEFAULT_ACTIVE_STATUSES],
        stage: [],
        company: []
    });

    // Fetch Jobs
    const fetchJobs = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/jobs', { cache: 'no-store' });
            const json = await res.json();
            if (json.success) {
                setJobs(json.data);
            }
        } catch (error) {
            console.error('Failed to load jobs', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    // Filter Logic
    const filteredJobs = useMemo(() => {
        return jobs.filter(job => {
            // 1. Status Filter
            if (filters.status.length > 0) {
                // Show only selected statuses
                if (!filters.status.includes(job.status)) return false;
            }
            // ELSE: If filters.status is empty, we show EVERYTHING (no hidden archive)

            // 2. Stage Filter
            if (filters.stage.length > 0 && !filters.stage.includes(job.stage)) return false;

            // 3. Company Filter
            return !(filters.company.length > 0 && !filters.company.includes(job.company));
        });
    }, [jobs, filters]);

    // Handler for filter changes
    const handleFilterChange = (category: 'status' | 'stage' | 'company', value: string) => {
        setFilters(prev => {
            const current = prev[category] as string[];
            const updated = current.includes(value)
                ? current.filter(item => item !== value) // Remove if exists
                : [...current, value]; // Add if doesn't exist
            return { ...prev, [category]: updated };
        });
    };

    // TanStack Table Configuration
    const columnHelper = createColumnHelper<Job>();

    const columns = useMemo(() => [
        columnHelper.accessor('company', {
            header: t('table.companyAndRole'),
            cell: info => (
                <div>
                    <div className="font-medium text-foreground">{info.getValue()}</div>
                    <div className="text-sm text-muted-foreground">{info.row.original.role}</div>
                </div>
            ),
        }),
        columnHelper.accessor('status', {
            header: t('table.status'),
            cell: info => (
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                    ${info.getValue() === 'Interviewing' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' :
                        info.getValue() === 'Waiting' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300' :
                            /*info.getValue() === 'Planned' ? 'bg-purple-100 text-purple-800' :*/
                            info.getValue() === 'No hire' ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400' :
                                'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'}`}>
                    {tStatus(info.getValue())}
                </span>
            ),
        }),
        columnHelper.accessor('stage', {
            header: t('table.stage'),
            cell: info => <span className="text-sm text-foreground">{info.getValue()}</span>,
        }),
        columnHelper.accessor('date_applied', {
            header: t('table.dateApplied'),
            cell: info => <span className="text-sm text-muted-foreground">{info.getValue()}</span>,
        }),
        columnHelper.accessor('link', {
            header: t('table.actions'),
            enableSorting: false,
            cell: info => info.getValue() ? (
                <a
                    href={info.getValue() || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-indigo-700 bg-indigo-100 hover:bg-indigo-200 dark:text-indigo-300 dark:bg-indigo-900/50 dark:hover:bg-indigo-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    {t('table.jobLink')}
                </a>
            ) : null,
        }),
    ], [columnHelper, t, tStatus]);

    const table = useReactTable({
        data: filteredJobs,
        columns,
        state: {
            sorting,
        },
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
    });

    return (
        <main className="min-h-screen bg-background text-foreground flex flex-col">
            {/* Navbar */}
            <header
                className="bg-card border-b border-border px-8 py-4 flex justify-between items-center sticky top-0 z-10">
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
                        onFilterChange={handleFilterChange}
                        onClear={() => setFilters({ status: [], stage: [], company: [] })}
                    />
                </div>

                {/* Main Content Table */}
                <div className="flex-1 bg-card shadow-sm rounded-lg border border-border overflow-hidden">
                    {loading ? (
                        <div className="p-12 text-center text-gray-500">{t('loading')}</div>
                    ) : filteredJobs.length === 0 ? (
                        <div className="p-12 text-center text-gray-500">
                            {t('noJobs')}
                            <button onClick={() => setFilters({ status: [], stage: [], company: [] })}
                                className="text-blue-600 hover:underline ml-1">
                                {t('clearFilters')}
                            </button>
                        </div>
                    ) : (

                        <div>
                            {/* Mobile Card View */}
                            <div className="grid grid-cols-1 gap-4 md:hidden p-4">
                                {filteredJobs.map((job) => (
                                    <div
                                        key={job.id}
                                        onClick={(e) => {
                                            const target = e.target as HTMLElement;
                                            if (target.closest('a') || target.closest('button')) return;
                                            router.push(`/${locale}/jobs/${job.id}`);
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
                                                <span className="block mb-1">Stage: <span className="text-foreground font-medium">{job.stage}</span></span>
                                                <span>Applied: {job.date_applied}</span>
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

                            {/* Desktop Table View */}
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-muted text-muted-foreground text-xs uppercase font-semibold tracking-wider">
                                        {table.getHeaderGroups().map(headerGroup => (
                                            <tr key={headerGroup.id}>
                                                {headerGroup.headers.map(header => (
                                                    <th key={header.id} className="px-6 py-4 border-b border-border cursor-pointer hover:bg-muted/80 transition-colors select-none"
                                                        onClick={header.column.getToggleSortingHandler()}>
                                                        <div className="flex items-center gap-2">
                                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                                            {{
                                                                asc: ' 🔼',
                                                                desc: ' 🔽',
                                                            }[header.column.getIsSorted() as string] ?? null}
                                                        </div>
                                                    </th>
                                                ))}
                                            </tr>
                                        ))}
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                        {table.getRowModel().rows.map(row => (
                                            <tr
                                                key={row.id}
                                                onClick={(e) => {
                                                    // Prevent navigation if clicking on a button or link inside the row
                                                    const target = e.target as HTMLElement;
                                                    if (target.closest('a') || target.closest('button')) return;
                                                    router.push(`/${locale}/jobs/${row.original.id}`);
                                                }}
                                                className="hover:bg-blue-50 dark:hover:bg-blue-900/20 transition group cursor-pointer"
                                            >
                                                {row.getVisibleCells().map(cell => (
                                                    <td key={cell.id} className="px-6 py-4">
                                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <AddJobModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={() => {
                    fetchJobs();
                    // Keep the 'Waiting' filter active even after adding a new job
                    // or you can set it to empty [] if you want to see the new job immediately regardless of status
                    setFilters(prev => ({ ...prev, status: ['Waiting'] }));
                }}
            />
        </main >
    );
}
