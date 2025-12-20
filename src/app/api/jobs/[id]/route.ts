// src/app/api/jobs/[id]/route.ts
import { NextResponse } from 'next/server';
import { loadSheets } from '@/lib/googleSheets';
import { getCachedData, invalidateCache } from '@/lib/store';

// GET: Fetch Single Job
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    try {
        // 1. Get from Cache (Fast!)
        const { jobs } = await getCachedData();
        const job = jobs.find(j => j.id === id);

        if (!job) {
            return NextResponse.json({ success: false, error: 'Job not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: job });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to fetch job' }, { status: 500 });
    }
}

// PATCH: Update
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const body = await request.json();
    const { jobsSheet, activitiesSheet } = await loadSheets();

    try {
        // We must interact with the Sheet directly for writes
        // We can't use the cache objects for saving

        if (body.type === 'UPDATE_JOB') {
            await jobsSheet.loadHeaderRow();
            const jobRows = await jobsSheet.getRows();
            const jobRow = jobRows.find(r => (r.get('id') || r._rawData[0]) === id);

            if (jobRow) {
                if (body.status) jobRow.set('status', body.status);
                if (body.stage) jobRow.set('stage', body.stage);
                if (body.notes) jobRow.set('notes', body.notes);
                await jobRow.save();
            }
        }

        if (body.type === 'ADD_ACTIVITY') {
            await activitiesSheet.addRow({
                id: crypto.randomUUID(),
                job_id: id,
                date: body.date, // Already formatted by frontend
                action: body.action,
                notes: body.notes || ''
            });
        }

        // IMPORTANT: Clear cache
        invalidateCache();

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ success: false, error: 'Update failed' }, { status: 500 });
    }
}