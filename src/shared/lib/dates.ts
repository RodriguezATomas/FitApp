import { MILLISECONDS_PER_DAY } from "./time-constants";

const ISO_DATE_LOCALE = "en-CA";
const ISO_DATE_LENGTH = 10;

export const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// en-CA formatea como AAAA-MM-DD, el formato de los campos de tipo fecha.
export function getTodayInTimeZone(timeZone: string, now: Date = new Date()): string {
  return new Intl.DateTimeFormat(ISO_DATE_LOCALE, {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

// Las fechas sin hora se tratan en UTC para que el cambio de horario no sume ni reste días.
export function isoDateToUtcTime(isoDate: string): number {
  return Date.parse(`${isoDate}T00:00:00Z`);
}

export function shiftIsoDate(isoDate: string, days: number): string {
  return new Date(isoDateToUtcTime(isoDate) + days * MILLISECONDS_PER_DAY)
    .toISOString()
    .slice(0, ISO_DATE_LENGTH);
}

export function daysBetweenIsoDates(fromIsoDate: string, toIsoDate: string): number {
  return Math.round(
    (isoDateToUtcTime(toIsoDate) - isoDateToUtcTime(fromIsoDate)) / MILLISECONDS_PER_DAY,
  );
}
