import { describe, expect, it } from 'vitest';

import {
  getTodayDeDate,
  normalizeDate,
  parseSupportedDate,
  toGermanDateFromIso,
  toInputDate,
} from './dateUtils';

describe('dateUtils', () => {
  it('normalizes common formats to German style', () => {
    expect(normalizeDate('18.12.2025')).toBe('18.12.2025');
    expect(normalizeDate('13.2.2026')).toBe('13.02.2026');
    expect(normalizeDate('5/2/2026')).toBe('05.02.2026');
    expect(normalizeDate('15/12/2025')).toBe('15.12.2025');
    expect(normalizeDate('2026-2-5')).toBe('05.02.2026');
    expect(normalizeDate('2025-12-18')).toBe('18.12.2025');
  });

  it('keeps unsupported formats unchanged and rejects invalid dates', () => {
    expect(normalizeDate('31.02.2025')).toBe('31.02.2025');
    expect(normalizeDate('not-a-date')).toBe('not-a-date');
    expect(normalizeDate('')).toBe('');
  });

  it('parses supported date formats', () => {
    expect(parseSupportedDate('13.2.2026')).toEqual({
      day: 13,
      month: 2,
      year: 2026,
    });
    expect(parseSupportedDate('05/02/2026')).toEqual({
      day: 5,
      month: 2,
      year: 2026,
    });
    expect(parseSupportedDate('2026-2-5')).toEqual({
      day: 5,
      month: 2,
      year: 2026,
    });
    expect(parseSupportedDate('31.02.2026')).toBeNull();
  });

  it('converts ISO dates to German display', () => {
    expect(toGermanDateFromIso('2026-2-5')).toBe('05.02.2026');
    expect(toGermanDateFromIso('2025-01-09')).toBe('09.01.2025');
    expect(toGermanDateFromIso('')).toBe('');
  });

  it('converts German dates to input format', () => {
    expect(toInputDate('13.2.2026')).toBe('2026-02-13');
    expect(toInputDate('15.01.2025')).toBe('2025-01-15');
    expect(toInputDate('invalid')).toBe('');
    expect(toInputDate(null)).toBe('');
  });

  it('formats today in canonical German format', () => {
    const fixedDate = new Date(2026, 1, 13); // 13.02.2026
    expect(getTodayDeDate(fixedDate)).toBe('13.02.2026');
  });
});
