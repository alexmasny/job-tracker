// src/app/api/jobs/route.ts
import { NextResponse } from 'next/server';
import { loadSheets } from '@/lib/googleSheets';
import { getCachedData, invalidateCache } from '@/lib/store';

// Force this route to be dynamic (no static optimization)
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        // Check if user requested a force refresh (optional feature)
        const { searchParams } = new URL(request.url);
        const force = searchParams.get('refresh') === 'true';

        const data = await getCachedData(force);

        // Add headers to prevent browser caching
        return NextResponse.json(
            { success: true, data: data.jobs },
            {
                headers: {
                    'Cache-Control': 'no-store, max-age=0, must-revalidate',
                    'Pragma': 'no-cache'
                }
            }
        );
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch jobs' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { jobsSheet, activitiesSheet } = await loadSheets();

        // --- DATE LOGIC ---
        // By default, we take today
        let finalDate = new Date().toLocaleDateString('de-DE');

        // If the date comes from the front end (YYYY-MM-DD), convert it to DD.MM.YYYY.
        if (body.date) {
            const parts = body.date.split('-'); // [2025, 12, 15]
            if (parts.length === 3) {
                finalDate = `${parts[2]}.${parts[1]}.${parts[0]}`; // 15.12.2025
            }
        }


        // 1. Add Job to Sheet (Always direct write)
        const newJobId = crypto.randomUUID();
        await jobsSheet.addRow({
            id: newJobId,
            company: body.company,
            role: body.role,
            status: body.status || 'Waiting', //  Используем статус из формы или Waiting
            stage: 'CV',
            link: body.link,
            date_applied: finalDate,
            notes: body.notes || '',
            description: body.description || ''
        });

        // 2. Add Initial Activity
        await activitiesSheet.addRow({
            id: crypto.randomUUID(),
            job_id: newJobId,
            date: finalDate,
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