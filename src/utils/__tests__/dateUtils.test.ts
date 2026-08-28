import { describe, expect, it } from 'vitest';
import { classifyDeviation, diffInDays, formatDate, parseActivityDate } from '../dateUtils';

describe('parseActivityDate', () => {
  it('parses the CSV-specific format', () => {
    const date = parseActivityDate('2026-04-14 00:00:00.000');
    expect(date).not.toBeNull();
    expect(date?.getFullYear()).toBe(2026);
    expect(date?.getMonth()).toBe(3);
    expect(date?.getDate()).toBe(14);
  });

  it('falls back to native Date parsing for ISO strings', () => {
    const date = parseActivityDate('2026-04-14');
    expect(date).not.toBeNull();
  });

  it('returns null for empty or invalid input', () => {
    expect(parseActivityDate('')).toBeNull();
    expect(parseActivityDate('not-a-date')).toBeNull();
  });
});

describe('formatDate', () => {
  it('formats a valid date', () => {
    const date = parseActivityDate('2026-04-14 00:00:00.000');
    expect(formatDate(date)).toBe('2026-04-14');
  });

  it('returns a dash for null/invalid dates', () => {
    expect(formatDate(null)).toBe('-');
  });
});

describe('diffInDays', () => {
  it('computes positive diff when finish date is after target', () => {
    const finish = parseActivityDate('2026-04-20 00:00:00.000');
    const target = parseActivityDate('2026-04-14 00:00:00.000');
    expect(diffInDays(finish, target)).toBe(6);
  });

  it('computes negative diff when finish date is before target', () => {
    const finish = parseActivityDate('2026-04-10 00:00:00.000');
    const target = parseActivityDate('2026-04-14 00:00:00.000');
    expect(diffInDays(finish, target)).toBe(-4);
  });

  it('returns null when either date is missing', () => {
    expect(diffInDays(null, new Date())).toBeNull();
    expect(diffInDays(new Date(), null)).toBeNull();
  });
});

describe('classifyDeviation', () => {
  it('classifies non-positive diffs as ontime', () => {
    expect(classifyDeviation(-5)).toBe('ontime');
    expect(classifyDeviation(0)).toBe('ontime');
  });

  it('classifies small positive diffs as warning', () => {
    expect(classifyDeviation(1)).toBe('warning');
    expect(classifyDeviation(3)).toBe('warning');
  });

  it('classifies large positive diffs as delayed', () => {
    expect(classifyDeviation(4)).toBe('delayed');
    expect(classifyDeviation(30)).toBe('delayed');
  });

  it('treats null diff as ontime', () => {
    expect(classifyDeviation(null)).toBe('ontime');
  });
});
