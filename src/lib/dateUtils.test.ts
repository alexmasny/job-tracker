import { describe, expect, it } from 'vitest';
import { normalizeDate, toGermanDateFromIso, toInputDate } from './dateUtils';

describe('dateUtils', () => {
    it('normalizes common formats to German style', () => {
        expect(normalizeDate('18.12.2025')).toBe('18.12.2025');
        expect(normalizeDate('15/12/2025')).toBe('15.12.2025');
        expect(normalizeDate('2025-12-18')).toBe('18.12.2025');
    });

    it('converts ISO dates to German display', () => {
        expect(toGermanDateFromIso('2025-01-09')).toBe('09.01.2025');
        expect(toGermanDateFromIso('')).toBe('');
    });

    it('converts German dates to input format', () => {
        expect(toInputDate('15.01.2025')).toBe('2025-01-15');
        expect(toInputDate(null)).toBe('');
    });
});
