// src/app/api/jobs/route.ts
import { NextResponse } from 'next/server';
import { loadSheets } from '@/lib/googleSheets';
import { getCachedData, invalidateCache } from '@/lib/store';

export async function GET(request: Request) {
    try {
        // Check if user requested a force refresh (optional feature)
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

        // 1. Add Job to Sheet (Always direct write)
        const newJobId = crypto.randomUUID();
        await jobsSheet.addRow({
            id: newJobId,
            company: body.company,
            role: body.role,
            status: body.status || 'Waiting', //  Используем статус из формы или Waiting
            stage: 'CV',
            link: body.link,
            date_applied: new Date().toLocaleDateString('de-DE'),
            notes: body.notes || ''
        });

        // 2. Add Initial Activity
        await activitiesSheet.addRow({
            id: crypto.randomUUID(),
            job_id: newJobId,
            date: new Date().toLocaleDateString('de-DE'),
            action: '📨 Bewerbung abgeschickt',
            notes: 'Initial application'
        });

        // 3. Clear Cache so next read is fresh
        invalidateCache();

        return NextResponse.json({ success: true, message: 'Job added' });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ success: false, error: 'Failed to add job' }, { status: 500 });
    }
}