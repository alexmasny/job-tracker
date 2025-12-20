import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import { normalizeDate } from '@/lib/dateUtils'; // We can reuse our logic!

async function fixDates() {
    console.log('🧹 Cleaning up dates in Google Sheets...');

    const rawKey = process.env.GOOGLE_PRIVATE_KEY;
    if (!rawKey) throw new Error("Key missing");
    const formattedKey = rawKey.replace(/\\n/g, '\n');

    const serviceAccountAuth = new JWT({
        email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        key: formattedKey,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const doc = new GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID as string, serviceAccountAuth);
    await doc.loadInfo();

    // 1. Fix Jobs Sheet
    const jobsSheet = doc.sheetsByTitle['Jobs'];
    const jobRows = await jobsSheet.getRows();
    console.log(`Processing ${jobRows.length} jobs...`);

    for (const row of jobRows) {
        const oldDate = row.get('date_applied');
        const newDate = normalizeDate(oldDate);

        if (oldDate !== newDate) {
            console.log(`Fixing Job: ${oldDate} -> ${newDate}`);
            row.set('date_applied', newDate);
            await row.save(); // Save immediately (slower but safer)
        }
    }

    // 2. Fix Activities Sheet
    const actSheet = doc.sheetsByTitle['Activities'];
    const actRows = await actSheet.getRows();
    console.log(`Processing ${actRows.length} activities...`);

    for (const row of actRows) {
        const oldDate = row.get('date');
        const newDate = normalizeDate(oldDate);

        if (oldDate !== newDate) {
            console.log(`Fixing Activity: ${oldDate} -> ${newDate}`);
            row.set('date', newDate);
            await row.save();
        }
    }

    console.log('✨ All dates normalized!');
}

fixDates().catch(console.error);