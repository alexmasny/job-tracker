// src/app/api/jobs/route.ts
import { NextResponse } from 'next/server';
import { loadSheets } from '@/lib/googleSheets';
import { getCachedData, invalidateCache } from '@/lib/store';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const force = searchParams.get('refresh') === 'true';

        const data = await getCachedData(force);
        return NextResponse.json({ success: true, data: data.jobs });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch jobs' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { jobsSheet, activitiesSheet } = await loadSheets();

        // --- DATE HANDLING START ---
        let finalDate = new Date().toLocaleDateString('de-DE'); // Default fallback

        if (body.date) {
            // Convert YYYY-MM-DD (Input) -> DD.MM.YYYY (Sheet)
            const parts = body.date.split('-'); // [2025, 01, 15]
            if (parts.length === 3) {
                finalDate = `${parts[2]}.${parts[1]}.${parts[0]}`;
            }
        }
        // --- DATE HANDLING END ---

        // 1. Add Job to Sheet
        const newJobId = crypto.randomUUID();
        await jobsSheet.addRow({
            id: newJobId,
            company: body.company,
            role: body.role,
            status: 'Waiting',
            stage: 'CV',
            link: body.link,
            date_applied: finalDate, // Use our custom date
            notes: body.notes || ''
        });

        // 2. Add Initial Activity
        await activitiesSheet.addRow({
            id: crypto.randomUUID(),
            job_id: newJobId,
            date: finalDate,         // Use our custom date here too
            action: '📨 Bewerbung abgeschickt',
            notes: 'Initial application'
        });

        // 3. Clear Cache
        invalidateCache();

        return NextResponse.json({ success: true, message: 'Job added' });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ success: false, error: 'Failed to add job' }, { status: 500 });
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
            const jobRow = jobRows.find(r => (r.get('id') || r._rawData[0]) === id);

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
                        const jobId = r.get('job_id') || r._rawData[1];
                        const notes = r.get('notes') || r._rawData[4];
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
        }

        invalidateCache();
        return NextResponse.json({ success: true });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ success: false, error: 'Update failed' }, { status: 500 });
    }
}