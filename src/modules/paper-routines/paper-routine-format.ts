import { DEFAULT_INTL_LOCALE } from "@/i18n";
import { isoDateToUtcTime } from "@/shared/lib/dates";
import { BYTES_PER_MEGABYTE } from "./constants";

const BYTES_PER_KILOBYTE = 1024;
const DATE_ONLY_TIME_ZONE = "UTC";

const longDateFormatter = new Intl.DateTimeFormat(DEFAULT_INTL_LOCALE, {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: DATE_ONLY_TIME_ZONE,
});
const megabyteFormatter = new Intl.NumberFormat(DEFAULT_INTL_LOCALE, {
  style: "unit",
  unit: "megabyte",
  maximumFractionDigits: 1,
});
const kilobyteFormatter = new Intl.NumberFormat(DEFAULT_INTL_LOCALE, {
  style: "unit",
  unit: "kilobyte",
  maximumFractionDigits: 0,
});

// Las fechas sin hora se formatean en UTC para que no cambien de día según el servidor.
export function formatRoutineDate(isoDate: string): string {
  return longDateFormatter.format(isoDateToUtcTime(isoDate));
}

export function formatFileSize(bytes: number): string {
  if (bytes >= BYTES_PER_MEGABYTE) return megabyteFormatter.format(bytes / BYTES_PER_MEGABYTE);
  return kilobyteFormatter.format(Math.max(1, Math.round(bytes / BYTES_PER_KILOBYTE)));
}
