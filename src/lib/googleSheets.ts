import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';

// 1. Authenticate with Google
const serviceAccountAuth = new JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'), // Fixes newline issues
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

export const doc = new GoogleSpreadsheet(
    process.env.GOOGLE_SHEET_ID as string,
    serviceAccountAuth
);

// 2. Define Headers for our two sheets
// We will auto-create these if they don't exist
export const JOB_HEADERS = [
    'id',
    'company',
    'role',
    'status',      // e.g., Waiting, Interviewing, No hire
    'stage',       // "Where it stopped" e.g., CV, 1st Interview
    'link',
    'date_applied',
    'notes',
    'description'
];

export const ACTIVITY_HEADERS = [
    'id',
    'job_id',      // Links this activity to a specific job (optional)
    'date',
    'action',      // e.g., "Bewerbung abgeschickt", "Call with Kevin"
    'notes'
];

// 3. Helper function to load the doc and prepare sheets
export async function loadSheets() {
    await doc.loadInfo();

    // Get or Create "Jobs" Sheet
    let jobsSheet = doc.sheetsByTitle['Jobs'];
    if (!jobsSheet) {
        jobsSheet = await doc.addSheet({ title: 'Jobs', headerValues: JOB_HEADERS });
    }

    // Get or Create "Activities" Sheet
    let activitiesSheet = doc.sheetsByTitle['Activities'];
    if (!activitiesSheet) {
        activitiesSheet = await doc.addSheet({ title: 'Activities', headerValues: ACTIVITY_HEADERS });
    }

    return { jobsSheet, activitiesSheet };
}