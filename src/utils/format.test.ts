import { describe, it, expect } from 'vitest';
import { formatDateTime, formatDateShort } from './format';

describe('format', () => {
  describe('formatDateTime', () => {
    it('formats ISO string to locale date time', () => {
      const result = formatDateTime('2025-02-04T14:30:45.000Z');
      expect(result).toMatch(/\d{1,2}\/\d{1,2}\/\d{2,4}/);
      expect(result).toMatch(/\d{1,2}:\d{2}:\d{2}/);
    });

    it('handles valid ISO date string', () => {
      const result = formatDateTime('2025-01-15T09:00:00.000Z');
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('formatDateShort', () => {
    it('formats ISO string to short date (de-DE style)', () => {
      const result = formatDateShort('2025-02-04T14:30:45.000Z');
      expect(result).toMatch(/\d{1,2}\.\d{1,2}\.\d{4}/);
    });

    it('returns non-empty string for valid input', () => {
      const result = formatDateShort('2025-12-31T23:59:59.000Z');
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });
});
