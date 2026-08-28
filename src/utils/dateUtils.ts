import { differenceInCalendarDays, format, isValid, parse } from 'date-fns';

/**
 * Parses dates in the CSV format "2026-04-14 00:00:00.000" (or ISO strings) into Date objects.
 */
export function parseActivityDate(value: string): Date | null {
  if (!value) return null;
  const trimmed = value.trim();
  // Try the CSV-specific format first: yyyy-MM-dd HH:mm:ss.SSS
  const parsed = parse(trimmed, 'yyyy-MM-dd HH:mm:ss.SSS', new Date());
  if (isValid(parsed)) return parsed;

  const fallback = new Date(trimmed);
  return isValid(fallback) ? fallback : null;
}

export function formatDate(date: Date | null, dateFormat = 'yyyy-MM-dd'): string {
  if (!date || !isValid(date)) return '-';
  return format(date, dateFormat);
}

/**
 * Returns the number of calendar days between the planned finish date and the target date.
 * Positive value = finish date is after target (delayed), negative = before target (ahead of time).
 */
export function diffInDays(finishDate: Date | null, targetDate: Date | null): number | null {
  if (!finishDate || !targetDate) return null;
  return differenceInCalendarDays(finishDate, targetDate);
}

export type DeviationStatus = 'ontime' | 'warning' | 'delayed';

/**
 * Classifies a deviation (in days) into a status used for color coding.
 * - ontime: finish date is on/before target date
 * - warning: finish date is up to `warningThreshold` days after target date
 * - delayed: finish date is more than `warningThreshold` days after target date
 */
export function classifyDeviation(diffDays: number | null, warningThreshold = 3): DeviationStatus {
  if (diffDays === null) return 'ontime';
  if (diffDays <= 0) return 'ontime';
  if (diffDays <= warningThreshold) return 'warning';
  return 'delayed';
}
