import { NextResponse } from 'next/server';
import { loadSheets } from '@/lib/googleSheets';

// GET: Fetch Single Job + Its Activities
export async function GET(request: Request, { params }: { params: { id: string } }) {
    const { id } = params;
    const { jobsSheet, activitiesSheet } = await loadSheets();

    // 1. Find Job
    const jobRows = await jobsSheet.getRows();
    const jobRow = jobRows.find(r => r.get('id') === id);

    if (!jobRow) {
        return NextResponse.json({ success: false, error: 'Job not found' }, { status: 404 });
    }

    // 2. Find Related Activities
    const activityRows = await activitiesSheet.getRows();
    const relatedActivities = activityRows
        .filter(r => r.get('job_id') === id)
        .map(r => ({
            id: r.get('id'),
            date: r.get('date'),
            action: r.get('action'),
            notes: r.get('notes')
        }));

    const jobData = {
        id: jobRow.get('id'),
        company: jobRow.get('company'),
        role: jobRow.get('role'),
        status: jobRow.get('status'),
        stage: jobRow.get('stage'),
        link: jobRow.get('link'),
        date_applied: jobRow.get('date_applied'),
        notes: jobRow.get('notes'),
        activities: relatedActivities
    };

    return NextResponse.json({ success: true, data: jobData });
}

// PATCH: Update Job Status/Stage OR Add Activity
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
    const { id } = params;
    const body = await request.json();
    const { jobsSheet, activitiesSheet } = await loadSheets();

    // Mode A: Update Job Fields (Status/Stage)
    if (body.type === 'UPDATE_JOB') {
        const jobRows = await jobsSheet.getRows();
        const jobRow = jobRows.find(r => r.get('id') === id);

        if (jobRow) {
            if (body.status) jobRow.set('status', body.status);
            if (body.stage) jobRow.set('stage', body.stage);
            if (body.notes) jobRow.set('notes', body.notes);
            await jobRow.save();
            return NextResponse.json({ success: true });
        }
    }

    // Mode B: Add New Activity
    if (body.type === 'ADD_ACTIVITY') {
        await activitiesSheet.addRow({
            id: crypto.randomUUID(),
            job_id: id,
            date: body.date, // e.g., "16.12.2025"
            action: body.action,
            notes: body.notes
        });
        return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: 'Invalid Request' }, { status: 400 });
}