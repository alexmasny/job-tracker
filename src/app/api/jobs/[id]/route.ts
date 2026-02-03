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

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const body = await request.json();
    const { jobsSheet, activitiesSheet } = await loadSheets();

    try {
        if (body.type === 'UPDATE_JOB') {
            await jobsSheet.loadHeaderRow();
            const jobRows = await jobsSheet.getRows();
            const jobRow = jobRows.find(r => (r.get('id') || (r as any)._rawData[0]) === id);

            if (jobRow) {
                if (body.company !== undefined) jobRow.set('company', body.company);
                if (body.role !== undefined) jobRow.set('role', body.role);
                if (body.link !== undefined) jobRow.set('link', body.link);

                // --- DATE SYNC LOGIC ---
                if (body.date_applied) {
                    // 1. Convert YYYY-MM-DD -> DD.MM.YYYY
                    const parts = body.date_applied.split('-');
                    const germanDate = (parts.length === 3) ? `${parts[2]}.${parts[1]}.${parts[0]}` : body.date_applied;

                    // 2. Update Job Sheet
                    jobRow.set('date_applied', germanDate);

                    // 3. Update Activity Sheet (Sync)
                    await activitiesSheet.loadHeaderRow();
                    const actRows = await activitiesSheet.getRows();

                    // Find the "Initial" activity for this job
                    // (Usually has action 'Bewerbung abgeschickt' OR is just the first one added)
                    const initialAct = actRows.find(r => {
                        const jobId = r.get('job_id') || (r as any)._rawData[1];
                        const notes = r.get('notes') || (r as any)._rawData[4];
                        return jobId === id && (notes === 'Initial application' || notes === 'Initial entry');
                    });

                    if (initialAct) {
                        initialAct.set('date', germanDate);
                        await initialAct.save();
                    }
                }

                if (body.status) jobRow.set('status', body.status);
                if (body.stage) jobRow.set('stage', body.stage);
                if (body.notes) jobRow.set('notes', body.notes);

                await jobRow.save();
            }
        }

        if (body.type === 'ADD_ACTIVITY') {
            // ... (Keep existing logic)
            await activitiesSheet.addRow({
                id: crypto.randomUUID(),
                job_id: id,
                date: body.date,
                action: body.action,
                notes: body.notes || ''
            });

            // AUTOMATION
            // If action contains ❌, set status to 'No hire'
            if (body.action && body.action.includes('❌')) {
                await jobsSheet.loadHeaderRow();
                const allJobs = await jobsSheet.getRows();
                const jobToUpdate = allJobs.find(j => (j.get('id') || (j as any)._rawData[0]) === id);

                if (jobToUpdate) {
                    jobToUpdate.set('status', 'No hire');
                    await jobToUpdate.save();
                }
            } else if (body.action && body.action.includes('2.')) {
                await jobsSheet.loadHeaderRow();
                const allJobs = await jobsSheet.getRows();
                const jobToUpdate = allJobs.find(j => (j.get('id') || (j as any)._rawData[0]) === id);

                if (jobToUpdate) {
                    jobToUpdate.set('stage', '2nd interview');
                    await jobToUpdate.save();
                }
            }
        }

        invalidateCache();
        return NextResponse.json({ success: true });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ success: false, error: 'Update failed' }, { status: 500 });
    }
}


