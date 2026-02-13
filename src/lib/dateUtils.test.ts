import { describe, expect, it } from 'vitest';

import { normalizeDate, toGermanDateFromIso, toInputDate } from './dateUtils';

describe('dateUtils', () => {
  it('normalizes common formats to German style', () => {
    expect(normalizeDate('18.12.2025')).toBe('18.12.2025');
    expect(normalizeDate('13.2.2026')).toBe('13.02.2026');
    expect(normalizeDate('5/2/2026')).toBe('05.02.2026');
    expect(normalizeDate('15/12/2025')).toBe('15.12.2025');
    expect(normalizeDate('2026-2-5')).toBe('05.02.2026');
    expect(normalizeDate('2025-12-18')).toBe('18.12.2025');
  });

  it('converts ISO dates to German display', () => {
    expect(toGermanDateFromIso('2026-2-5')).toBe('05.02.2026');
    expect(toGermanDateFromIso('2025-01-09')).toBe('09.01.2025');
    expect(toGermanDateFromIso('')).toBe('');
  });

  it('converts German dates to input format', () => {
    expect(toInputDate('13.2.2026')).toBe('2026-02-13');
    expect(toInputDate('15.01.2025')).toBe('2025-01-15');
    expect(toInputDate(null)).toBe('');
  });
});
