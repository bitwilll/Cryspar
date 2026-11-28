/**
 * Calendar-day helpers for the member portal.
 *
 * The portal stores dates as plain ISO days ("2026-11-02") and never as times.
 * Nothing here reads the clock: callers pass the instant in, so every function
 * is safe to call while rendering.
 */

const DAY_MS = 86_400_000;
const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

function toUtcMs(isoDay: string): number {
  return Date.parse(`${isoDay}T00:00:00Z`);
}

/** True for a real calendar day written as YYYY-MM-DD. */
export function isIsoDay(value: unknown): value is string {
  if (typeof value !== "string" || !ISO_DAY.test(value)) return false;
  const ms = toUtcMs(value);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value;
}

/** The visitor’s own calendar day at the given instant. */
export function localIsoDay(ms: number): string {
  const date = new Date(ms);
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(isoDay: string, days: number): string {
  return new Date(toUtcMs(isoDay) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Whole days from one day to another. Negative when `to` is the earlier day. */
export function daysBetween(from: string, to: string): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / DAY_MS);
}
