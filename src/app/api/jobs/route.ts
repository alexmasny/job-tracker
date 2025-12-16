import { NextResponse } from 'next/server';
import { loadSheets } from '@/lib/googleSheets';

export async function GET() {
    try {
        const { jobsSheet } = await loadSheets();

        // Read rows
        const rows = await jobsSheet.getRows();

        // Transform rows into clean JSON objects
        const jobs = rows.map((row) => ({
            id: row.get('id'),
            company: row.get('company'),
            role: row.get('role'),
            status: row.get('status'),
            stage: row.get('stage'),
            link: row.get('link'),
            date_applied: row.get('date_applied'),
            notes: row.get('notes'),
        }));

        // Return the data
        return NextResponse.json({ success: true, data: jobs });
    } catch (error) {
        console.error('Sheet Error:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch jobs' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { jobsSheet, activitiesSheet } = await loadSheets();

        // 1. Add the Job
        const newJob = await jobsSheet.addRow({
            id: crypto.randomUUID(), // Generate a unique ID
            company: body.company,
            role: body.role,
            status: 'Waiting', // Default status
            stage: 'CV',       // Default stage
            link: body.link,
            date_applied: new Date().toLocaleDateString('de-DE'), // German date format
            notes: body.notes || ''
        });

        // 2. Add the initial "Applied" activity to the log
        await activitiesSheet.addRow({
            id: crypto.randomUUID(),
            job_id: newJob.get('id'),
            date: new Date().toLocaleDateString('de-DE'),
            action: 'Bewerbung abgeschickt',
            notes: 'Initial application'
        });

        return NextResponse.json({ success: true, message: 'Job added' });
    } catch (error) {
        console.error('Sheet Error:', error);
        return NextResponse.json({ success: false, error: 'Failed to add job' }, { status: 500 });
    }
}