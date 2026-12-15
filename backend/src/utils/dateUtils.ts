/**
 * Format a Date or ISO string to YYYY-MM-DD (UTC date portion) to match
 * HTML <input type="date"> and frontend Calendar / utils expectations.
 */
export function toDateOnlyString(value: Date | string | undefined | null): string {
  if (!value) return '';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
}

/**
 * Parse a YYYY-MM-DD or ISO string into a UTC midnight Date object.
 */
export function parseDateInput(value: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T00:00:00.000Z`);
  }
  return new Date(value);
}

/**
 * Return start of today in UTC (00:00:00.000Z) for consistent overdue comparisons.
 */
export function getStartOfTodayUTC(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}
