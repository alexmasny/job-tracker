// src/lib/dateUtils.ts

export function normalizeDate(dateStr: string | undefined | null): string {
    if (!dateStr) return '';

    const clean = dateStr.trim();

    // Case 1: Already correct (e.g. "18.12.2025")
    if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(clean)) {
        return clean;
    }

    // Case 2: Slashes (e.g. "15/12/2025" or "15/1/2025")
    // We assume DD/MM/YYYY based on your description
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(clean)) {
        return clean.replace(/\//g, '.');
    }

    // Case 3: ISO format (e.g. "2025-12-18")
    if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(clean)) {
        const [y, m, d] = clean.split('-');
        return `${d}.${m}.${y}`;
    }

    // Case 4: Try standard Javascript parser as fallback
    const d = new Date(clean);
    if (!isNaN(d.getTime())) {
        return d.toLocaleDateString('de-DE');
    }

    // If all else fails, return original
    return clean;
}

export function toGermanDateFromIso(isoDate: string | undefined | null): string {
    if (!isoDate) return '';
    const parts = isoDate.split('-');
    if (parts.length === 3) {
        return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }
    return normalizeDate(isoDate);
}

export function toInputDate(deDate: string | undefined | null): string {
    if (!deDate) return '';
    const parts = deDate.split('.');
    if (parts.length === 3) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return '';
}
