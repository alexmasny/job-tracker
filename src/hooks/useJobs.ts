import { useState, useEffect, useMemo, useCallback } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DEFAULT_ACTIVE_STATUSES, JobStatus, JobStage } from '@/lib/jobConstants';
import type { Job } from '@/lib/types';

export interface Filters {
    status: JobStatus[];
    stage: JobStage[];
    company: string[];
}

export function useJobs() {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);

    // Sorting State
    const [sorting, setSorting] = useState<SortingState>([{ id: 'status', desc: false }]);

    // Filter State
    const [filters, setFilters] = useState<Filters>({
        status: [...DEFAULT_ACTIVE_STATUSES],
        stage: [],
        company: []
    });

    // Fetch Jobs
    const fetchJobs = useCallback(async () => {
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
    }, []);

    useEffect(() => {
        fetchJobs();
    }, [fetchJobs]);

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
    const handleFilterChange = useCallback((category: 'status' | 'stage' | 'company', value: string) => {
        setFilters(prev => {
            const current = prev[category] as string[];
            const updated = current.includes(value)
                ? current.filter(item => item !== value) // Remove if exists
                : [...current, value]; // Add if doesn't exist
            return { ...prev, [category]: updated };
        });
    }, []);

    const clearFilters = useCallback(() => {
        setFilters({ status: [], stage: [], company: [] });
    }, []);

    // Specific helper to reset to default view (Waiting)
    const resetFiltersToDefault = useCallback(() => {
        setFilters(prev => ({ ...prev, status: ['Waiting'] }));
    }, []);

    return {
        jobs, // Raw jobs if needed for counts
        filteredJobs,
        loading,
        filters,
        sorting,
        setSorting,
        handleFilterChange,
        clearFilters,
        resetFiltersToDefault,
        refreshJobs: fetchJobs
    };
}
