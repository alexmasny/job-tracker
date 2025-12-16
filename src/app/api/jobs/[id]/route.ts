import { NextResponse } from 'next/server';
import { loadSheets } from '@/lib/googleSheets';

// GET: Fetch Single Job + Its Activities
export async function GET(request: Request, { params }: { params: { id: string } }) {
    // Await params for Next.js 15+ (if using older Next.js, this is still safe)
    const resolvedParams = await Promise.resolve(params);
    const id = resolvedParams.id;

    const { jobsSheet, activitiesSheet } = await loadSheets();

    try {
        // 1. Force Load Headers to ensure mapping works
        await jobsSheet.loadHeaderRow();

        // Debug: Check what the code thinks the headers are
        // console.log('Detected Headers:', jobsSheet.headerValues);

        // 2. Fetch all rows
        const jobRows = await jobsSheet.getRows();

        // 3. Robust Find Strategy
        const jobRow = jobRows.find((r) => {
            // Primary: Try getting by column name
            const byName = r.get('id');
            // Fallback: Try raw data index 0 (if headers are messed up)
            const byIndex = r._rawData[0];

            return byName === id || byIndex === id;
        });

        if (!jobRow) {
            console.error(`Job with ID ${id} not found in ${jobRows.length} rows.`);
            return NextResponse.json({ success: false, error: 'Job not found' }, { status: 404 });
        }

        // 4. Find Related Activities
        // We also use the fallback strategy for activities just in case
        await activitiesSheet.loadHeaderRow();
        const activityRows = await activitiesSheet.getRows();

        const relatedActivities = activityRows
            .filter((r) => {
                const jobId = r.get('job_id') || r._rawData[1]; // Column 2 is job_id
                return jobId === id;
            })
            .map((r) => ({
                id: r.get('id') || r._rawData[0],
                date: r.get('date') || r._rawData[2],
                action: r.get('action') || r._rawData[3],
                notes: r.get('notes') || r._rawData[4]
            }));

        // 5. Construct Response
        // Using fallbacks for the job data too
        const jobData = {
            id: jobRow.get('id') || jobRow._rawData[0],
            company: jobRow.get('company') || jobRow._rawData[1],
            role: jobRow.get('role') || jobRow._rawData[2],
            status: jobRow.get('status') || jobRow._rawData[3],
            stage: jobRow.get('stage') || jobRow._rawData[4],
            link: jobRow.get('link') || jobRow._rawData[5],
            date_applied: jobRow.get('date_applied') || jobRow._rawData[6],
            notes: jobRow.get('notes') || jobRow._rawData[7],
            activities: relatedActivities
        };

        return NextResponse.json({ success: true, data: jobData });

    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch job' }, { status: 500 });
    }
}

// PATCH: Update Job Status OR Add Activity
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
    const resolvedParams = await Promise.resolve(params);
    const id = resolvedParams.id;

    const body = await request.json();
    const { jobsSheet, activitiesSheet } = await loadSheets();

    try {
        await jobsSheet.loadHeaderRow();

        // Mode A: Update Job Fields (Status/Stage)
        if (body.type === 'UPDATE_JOB') {
            const jobRows = await jobsSheet.getRows();
            const jobRow = jobRows.find((r) => {
                const rId = r.get('id') || r._rawData[0];
                return rId === id;
            });

            if (jobRow) {
                if (body.status) jobRow.set('status', body.status);
                if (body.stage) jobRow.set('stage', body.stage);
                if (body.notes) jobRow.set('notes', body.notes);
                await jobRow.save();
                return NextResponse.json({ success: true });
            } else {
                return NextResponse.json({ success: false, error: 'Job row not found for update' }, { status: 404 });
            }
        }

        // Mode B: Add New Activity
        if (body.type === 'ADD_ACTIVITY') {
            await activitiesSheet.addRow({
                id: crypto.randomUUID(),
                job_id: id,
                date: body.date,
                action: body.action,
                notes: body.notes || ''
            });
            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ success: false, error: 'Invalid Request' }, { status: 400 });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ success: false, error: 'Update failed' }, { status: 500 });
    }
}