// src/lib/dateUtils.ts

type ParsedDate = {
  day: number;
  month: number;
  year: number;
};

export function pad2(n: string | number): string {
  return String(n).padStart(2, '0');
}

function isValidDate(day: number, month: number, year: number): boolean {
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function formatDeDate(
  day: string | number,
  month: string | number,
  year: string | number
): string {
  return `${pad2(day)}.${pad2(month)}.${String(year)}`;
}

export function parseSupportedDate(
  value: string | undefined | null
): ParsedDate | null {
  if (!value) return null;

  const clean = value.trim();
  if (!clean) return null;

  const dotMatch = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(clean);
  if (dotMatch) {
    const day = Number(dotMatch[1]);
    const month = Number(dotMatch[2]);
    const year = Number(dotMatch[3]);
    return isValidDate(day, month, year) ? { day, month, year } : null;
  }

  const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(clean);
  if (slashMatch) {
    const day = Number(slashMatch[1]);
    const month = Number(slashMatch[2]);
    const year = Number(slashMatch[3]);
    return isValidDate(day, month, year) ? { day, month, year } : null;
  }

  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(clean);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    return isValidDate(day, month, year) ? { day, month, year } : null;
  }

  const parsed = new Date(clean);
  if (!isNaN(parsed.getTime())) {
    const day = parsed.getDate();
    const month = parsed.getMonth() + 1;
    const year = parsed.getFullYear();
    return isValidDate(day, month, year) ? { day, month, year } : null;
  }

  return null;
}

export function normalizeDate(dateStr: string | undefined | null): string {
  if (!dateStr) return '';

  const clean = dateStr.trim();
  if (!clean) return '';

  const parsed = parseSupportedDate(clean);
  if (parsed) {
    return formatDeDate(parsed.day, parsed.month, parsed.year);
  }

  // Keep existing behavior for unknown formats.
  return clean;
}

export function toGermanDateFromIso(
  isoDate: string | undefined | null
): string {
  if (!isoDate) return '';
  return normalizeDate(isoDate);
}

export function toInputDate(deDate: string | undefined | null): string {
  const normalized = normalizeDate(deDate);
  if (!normalized) return '';

  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(normalized);
  if (!match) return '';

  return `${match[3]}-${match[2]}-${match[1]}`;
}

export function getTodayDeDate(now: Date = new Date()): string {
  return formatDeDate(now.getDate(), now.getMonth() + 1, now.getFullYear());
}
