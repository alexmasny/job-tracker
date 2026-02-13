// src/app/api/jobs/[id]/route.ts
import { NextResponse } from 'next/server';

import { normalizeDate } from '@/lib/dateUtils';
import { loadSheets } from '@/lib/googleSheets';
import { getCachedData, invalidateCache } from '@/lib/store';

type UpdateJobPayload = {
  type: 'UPDATE_JOB';
  company?: string;
  role?: string;
  link?: string;
  date_applied?: string;
  status?: string;
  stage?: string;
  notes?: string;
  description?: string;
};

type AddActivityPayload = {
  type: 'ADD_ACTIVITY';
  date: string;
  action: string;
  notes?: string;
  updateStatus?: string | null;
  updateStage?: string | null;
};

type UpdateActivityPayload = {
  type: 'UPDATE_ACTIVITY';
  activityId: string;
  date: string;
  action: string;
  notes?: string;
};

type JobPatchPayload =
  | UpdateJobPayload
  | AddActivityPayload
  | UpdateActivityPayload;

// GET: Fetch Single Job
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    // 1. Get from Cache (Fast!)
    const { jobs } = await getCachedData();
    const job = jobs.find((j) => j.id === id);

    if (!job) {
      return NextResponse.json(
        { success: false, error: 'Job not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: job });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch job' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = (await request.json()) as JobPatchPayload;
  const { jobsSheet, activitiesSheet } = await loadSheets();

  try {
    if (body.type === 'UPDATE_JOB') {
      await jobsSheet.loadHeaderRow();
      const jobRows = await jobsSheet.getRows();
      const jobRow = jobRows.find(
        (r) => (r.get('id') || (r as any)._rawData[0]) === id
      );

      if (jobRow) {
        if (body.company !== undefined) jobRow.set('company', body.company);
        if (body.role !== undefined) jobRow.set('role', body.role);
        if (body.link !== undefined) jobRow.set('link', body.link);

        // --- DATE SYNC LOGIC ---
        if (body.date_applied) {
          const germanDate = normalizeDate(body.date_applied) || body.date_applied;

          // 2. Update Job Sheet
          jobRow.set('date_applied', germanDate);

          // 3. Update Activity Sheet (Sync)
          await activitiesSheet.loadHeaderRow();
          const actRows = await activitiesSheet.getRows();

          // Find the "Initial" activity for this job
          // (Usually has action 'Bewerbung abgeschickt' OR is just the first one added)
          const initialAct = actRows.find((r) => {
            const jobId = r.get('job_id') || (r as any)._rawData[1];
            const notes = r.get('notes') || (r as any)._rawData[4];
            return (
              jobId === id &&
              (notes === 'Initial application' || notes === 'Initial entry')
            );
          });

          if (initialAct) {
            initialAct.set('date', germanDate);
            await initialAct.save();
          }
        }

        if (body.status) jobRow.set('status', body.status);
        if (body.stage) jobRow.set('stage', body.stage);
        if (body.notes) jobRow.set('notes', body.notes);
        if (body.description !== undefined)
          jobRow.set('description', body.description);

        await jobRow.save();
      }
    }

    if (body.type === 'ADD_ACTIVITY') {
      const normalizedDate = normalizeDate(body.date) || body.date;
      // 1. Log the activity
      await activitiesSheet.addRow({
        id: crypto.randomUUID(),
        job_id: id,
        date: normalizedDate,
        action: body.action,
        notes: body.notes || '',
      });

      // 2. SYNC: Update status/stage if requested by frontend
      if (body.updateStatus || body.updateStage) {
        await jobsSheet.loadHeaderRow();
        const jobRows = await jobsSheet.getRows();
        const jobRow = jobRows.find(
          (r) => (r.get('id') || (r as any)._rawData[0]) === id
        );

        if (jobRow) {
          let changed = false;
          if (body.updateStatus) {
            jobRow.set('status', body.updateStatus);
            changed = true;
          }
          if (body.updateStage) {
            jobRow.set('stage', body.updateStage);
            changed = true;
          }

          if (changed) await jobRow.save();
        }
      }
    }

    if (body.type === 'UPDATE_ACTIVITY') {
      const normalizedDate = normalizeDate(body.date) || body.date;
      await activitiesSheet.loadHeaderRow();
      const actRows = await activitiesSheet.getRows();
      const actRow = actRows.find(
        (r) =>
          (r.get('id') || (r as any)._rawData[0]) === body.activityId &&
          (r.get('job_id') || (r as any)._rawData[1]) === id
      );

      if (actRow) {
        actRow.set('date', normalizedDate);
        actRow.set('action', body.action);
        actRow.set('notes', body.notes || '');
        await actRow.save();
      }
    }

    invalidateCache();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, error: 'Update failed' },
      { status: 500 }
    );
  }
}
