// src/app/page.tsx
'use client';
import { useEffect, useState, useMemo } from 'react';
import JobFilters from '@/components/JobFilters';
import AddJobModal from '@/components/AddJobModal';
import Link from 'next/link';

interface Job {
    id: string;
    company: string;
    role: string;
    status: string;
    stage: string;
    link: string;
    date_applied: string;
    notes: string;
}

export default function Home() {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Filter State
    // Default: 'Waiting' is selected, so the user sees active tasks first.
    const [filters, setFilters] = useState<{
        status: string[];
        stage: string[];
        company: string[];
    }>({
        status: ['Waiting', 'Interviewing', 'Planned'],
        stage:
            [],
        company:
            []
    })
        ;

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
            if (filters.company.length > 0 && !filters.company.includes(job.company)) return false;

            return true;
        });
    }, [jobs, filters]);

    // Handler for filter changes
    const handleFilterChange = (category: 'status' | 'stage' | 'company', value: string) => {
        setFilters(prev => {
            const current = prev[category];
            const updated = current.includes(value)
                ? current.filter(item => item !== value) // Remove if exists
                : [...current, value]; // Add if doesn't exist
            return { ...prev, [category]: updated };
        });
    };

    return (
        <main className="min-h-screen bg-gray-50 flex flex-col">
            {/* Navbar */}
            <header
                className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-bold text-gray-900">JobTracker</h1>
                    <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                        {filteredJobs.length} Results
                    </span>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition shadow-sm flex items-center gap-2"
                >
                    <span>+</span> Add Application
                </button>
            </header>

            <div className="flex-1 max-w-[1600px] w-full mx-auto p-8 flex gap-8 items-start">

                {/* Left Sidebar Filters */}
                <JobFilters
                    jobs={jobs}
                    selectedFilters={filters}
                    onFilterChange={handleFilterChange}
                    onClear={() => setFilters({ status: [], stage: [], company: [] })}
                />

                {/* Main Content Table */}
                <div className="flex-1 bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
                    {loading ? (
                        <div className="p-12 text-center text-gray-500">Loading your applications...</div>
                    ) : filteredJobs.length === 0 ? (
                        <div className="p-12 text-center text-gray-500">
                            No jobs match your filters.
                            <button onClick={() => setFilters({ status: [], stage: [], company: [] })}
                                className="text-blue-600 hover:underline ml-1">
                                Clear filters
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead
                                    className="bg-gray-50 text-gray-600 text-xs uppercase font-semibold tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4 border-b">Company & Role</th>
                                        <th className="px-6 py-4 border-b">Status</th>
                                        <th className="px-6 py-4 border-b">Stage</th>
                                        <th className="px-6 py-4 border-b">Date Applied</th>
                                        <th className="px-6 py-4 border-b">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredJobs.map((job) => (
                                        <tr key={job.id} className="hover:bg-blue-50/30 transition group">
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-gray-900">{job.company}</div>
                                                <div className="text-sm text-gray-500">{job.role}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                          ${job.status === 'Interviewing' ? 'bg-green-100 text-green-800' :
                                                        job.status === 'Waiting' ? 'bg-yellow-100 text-yellow-800' :
                                                            /*job.status === 'Planned' ? 'bg-purple-100 text-purple-800' :*/
                                                            job.status === 'No hire' ? 'bg-gray-100 text-gray-600' :
                                                                'bg-blue-100 text-blue-800'}`}>
                                                    {job.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{job.stage}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{job.date_applied}</td>
                                            <td className="px-6 py-4 text-sm">
                                                <div className="flex gap-3">
                                                    {job.link && (
                                                        <a href={job.link} target="_blank" rel="noopener noreferrer"
                                                            className="text-blue-600 hover:text-blue-800 font-medium">
                                                            Job Link
                                                        </a>
                                                    )}
                                                    <Link
                                                        href={`/jobs/${job.id}`}
                                                        className="text-gray-500 hover:text-gray-800 font-medium hover:underline"
                                                    >
                                                        Details
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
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
        </main>
    );
}