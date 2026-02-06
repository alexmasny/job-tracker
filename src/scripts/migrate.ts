// scripts/migrate.ts
import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

// --- CONFIGURATION ---
const CSV_FILENAME = 'import.csv';

const STATUS_MAP: Record<string, string> = {
    'Keine Einstellung': 'No hire',
    'Fertig': 'Done',
    'Warten': 'Waiting',
    'Interview': 'Interviewing',
    'Zusage': 'Offer',
    'Offen': 'Waiting',
};

// Define headers explicitly
const JOB_HEADERS = ['id', 'company', 'role', 'status', 'stage', 'link', 'date_applied', 'notes'];
const ACTIVITY_HEADERS = ['id', 'job_id', 'date', 'action', 'notes'];

async function migrate() {
    console.log('🚀 Starting Migration (Batch Mode)...');

    // --- KEY CHECK ---
    const rawKey = process.env.GOOGLE_PRIVATE_KEY;
    if (!rawKey) throw new Error("❌ GOOGLE_PRIVATE_KEY is missing.");
    const formattedKey = rawKey.replace(/\\n/g, '\n');

    // 1. Read CSV
    const csvPath = path.join(process.cwd(), CSV_FILENAME);
    if (!fs.existsSync(csvPath)) {
        console.error(`❌ Error: Could not find ${CSV_FILENAME}.`);
        return;
    }

    const fileContent = fs.readFileSync(csvPath, 'utf-8');
    const records = parse(fileContent, {
        columns: true,
        skip_empty_lines: true,
        relax_column_count: true
    });
    console.log(`📂 Found ${records.length} rows in CSV.`);

    // 2. Auth
    const serviceAccountAuth = new JWT({
        email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        key: formattedKey,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const doc = new GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID as string, serviceAccountAuth);
    await doc.loadInfo();

    // 3. Prepare Sheets
    let jobSheet = doc.sheetsByTitle['Jobs'];
    if (!jobSheet) {
        jobSheet = await doc.addSheet({ title: 'Jobs', headerValues: JOB_HEADERS });
    } else {
        console.log('Cleaning "Jobs" sheet...');
        await jobSheet.clear();
        await jobSheet.setHeaderRow(JOB_HEADERS);
    }

    let activitySheet = doc.sheetsByTitle['Activities'];
    if (!activitySheet) {
        activitySheet = await doc.addSheet({ title: 'Activities', headerValues: ACTIVITY_HEADERS });
    } else {
        console.log('Cleaning "Activities" sheet...');
        await activitySheet.clear();
        await activitySheet.setHeaderRow(ACTIVITY_HEADERS);
    }

    // 4. Process Rows (InMemory)
    let lastJobId = null;
    const jobsToInsert: any[] = [];
    const activitiesToInsert: any[] = [];

    console.log('⏳ Preparing data...');

    for (const row of records as any[]) {
        const company = row['Firmenname'];
        const action = row['Maßnahmen'];
        const role = row['Rolle'];
        const rawStatus = row['Status'];
        const stage = row['Wo es aufgehört hat?'];
        const date = row['Datum'];
        const link = row['Link'];
        const reason = row['Grund'];
        const notes = row['Anmerkungen'];

        const combinedNotes = [reason, notes].filter(Boolean).join('\n');
        const status = STATUS_MAP[rawStatus] || rawStatus || 'Waiting';

        if (company && company.trim() !== '') {
            lastJobId = crypto.randomUUID();

            jobsToInsert.push({
                id: lastJobId,
                company: company,
                role: role || 'Unknown Role',
                status: status,
                stage: stage || 'CV',
                link: link || '',
                date_applied: date || '',
                notes: combinedNotes
            });

            if (action && action.trim() !== '') {
                activitiesToInsert.push({
                    id: crypto.randomUUID(),
                    job_id: lastJobId,
                    date: date || '',
                    action: action,
                    notes: 'Initial entry'
                });
            }

        } else if (lastJobId && action && action.trim() !== '') {
            activitiesToInsert.push({
                id: crypto.randomUUID(),
                job_id: lastJobId,
                date: date || '',
                action: action,
                notes: combinedNotes
            });
        }
    }

    // 5. Batch Upload
    console.log(`📤 Uploading ${jobsToInsert.length} Jobs...`);
    if (jobsToInsert.length > 0) {
        // Split into chunks of 50 just to be safe
        const chunkSize = 50;
        for (let i = 0; i < jobsToInsert.length; i += chunkSize) {
            const chunk = jobsToInsert.slice(i, i + chunkSize);
            await jobSheet.addRows(chunk);
            console.log(`   ...batch ${i / chunkSize + 1} done`);
        }
    }

    console.log(`📤 Uploading ${activitiesToInsert.length} Activities...`);
    if (activitiesToInsert.length > 0) {
        const chunkSize = 50;
        for (let i = 0; i < activitiesToInsert.length; i += chunkSize) {
            const chunk = activitiesToInsert.slice(i, i + chunkSize);
            await activitySheet.addRows(chunk);
            console.log(`   ...batch ${i / chunkSize + 1} done`);
        }
    }

    console.log(`✅ Migration Complete!`);
}

migrate().catch(console.error);