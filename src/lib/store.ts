// src/lib/store.ts
import { loadSheets } from '@/lib/googleSheets';
import { GoogleSpreadsheetRow } from 'google-spreadsheet';
import { normalizeDate } from '@/lib/dateUtils';

// --- TYPES ---
export interface Activity {
    id: string;
    job_id: string;
    date: string;
    action: string;
    notes: string;
}

export interface Job {
    id: string;
    company: string;
    role: string;
    status: string;
    stage: string;
    link: string;
    date_applied: string;
    notes: string;
    activities: Activity[];
}

// --- CACHE STATE ---
let cacheData: { jobs: Job[]; activities: Activity[] } | null = null;
let lastFetchTime = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 Minutes (in milliseconds)

// --- HELPERS ---

// Helper to map a raw row to a clean Job object
function mapJob(row: GoogleSpreadsheetRow): Job {
    // Use fallback index access in case headers are wonky
    return {
        id: row.get('id') || row._rawData[0],
        company: row.get('company') || row._rawData[1],
        role: row.get('role') || row._rawData[2],
        status: row.get('status') || row._rawData[3],
        stage: row.get('stage') || row._rawData[4],
        link: row.get('link') || row._rawData[5],
        date_applied: normalizeDate(row.get('date_applied') || row._rawData[6]), // <--- FIX HERE
        notes: row.get('notes') || row._rawData[7],
        activities: [] // Will be filled later
    };
}

// Helper to map a raw row to a clean Activity object
function mapActivity(row: GoogleSpreadsheetRow): Activity {
    return {
        id: row.get('id') || row._rawData[0],
        job_id: row.get('job_id') || row._rawData[1],
        date: normalizeDate(row.get('date') || row._rawData[2]),
        action: row.get('action') || row._rawData[3],
        notes: row.get('notes') || row._rawData[4],
    };
}

// --- MAIN FUNCTIONS ---

export async function getCachedData(forceRefresh = false) {
    const now = Date.now();

    // Return cache if valid
    if (!forceRefresh && cacheData && (now - lastFetchTime < CACHE_TTL)) {
        // console.log('⚡️ Serving from Cache');
        return cacheData;
    }

    // console.log('🌐 Fetching from Google Sheets API...');
    const { jobsSheet, activitiesSheet } = await loadSheets();

    // Ensure headers are loaded for safety
    await jobsSheet.loadHeaderRow();
    await activitiesSheet.loadHeaderRow();

    const [jobRows, activityRows] = await Promise.all([
        jobsSheet.getRows(),
        activitiesSheet.getRows()
    ]);

    const activities = activityRows.map(mapActivity);
    const jobs = jobRows.map(mapJob);

    // Link activities to jobs
    jobs.forEach(job => {
        job.activities = activities
            .filter(a => a.job_id === job.id)
            .sort((a, b) => {
                // Optional: Sort by date if you want (requires parsing dates)
                return 0;
            });
    });

    // Update Cache
    cacheData = { jobs, activities };
    lastFetchTime = now;

    return cacheData;
}

// Call this after any WRITE operation
export function invalidateCache() {
    cacheData = null;
    lastFetchTime = 0;
}