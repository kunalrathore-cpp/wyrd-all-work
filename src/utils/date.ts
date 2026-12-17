const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseIsoParts(isoDate: string): { year: number; month: number; day: number } {
  const parts = isoDate.split('-').map(Number);
  return {
    year: parts[0] ?? 2026,
    month: parts[1] ?? 1,
    day: parts[2] ?? 1,
  };
}

/** Converts `YYYY-MM-DD` to UTC midnight milliseconds for timezone-safe math. */
export function toUtcDayMs(isoDate: string): number {
  const { year, month, day } = parseIsoParts(isoDate);
  return Date.UTC(year, month - 1, day);
}

/** Shifts an ISO calendar date by `deltaDays` days in UTC. */
export function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const { year, month, day } = parseIsoParts(isoDate);
  const date = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return date.toISOString().slice(0, 10);
}

/** Formats `YYYY-MM-DD` as `Nov 20`. */
export function formatIsoShort(isoDate: string): string {
  const { month, day } = parseIsoParts(isoDate);
  return `${MONTHS[month - 1] ?? 'Jan'} ${day}`;
}

/** Formats `YYYY-MM-DD` as `Nov 20, 2026`. */
export function formatIsoFull(isoDate: string): string {
  const { year, month, day } = parseIsoParts(isoDate);
  return `${MONTHS[month - 1] ?? 'Jan'} ${day}, ${year}`;
}
