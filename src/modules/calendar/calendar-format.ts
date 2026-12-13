import { DEFAULT_INTL_LOCALE, getMessages } from "@/i18n";
import { isoDateToUtcTime } from "@/shared/lib/dates";
import { getZonedDateTime } from "@/shared/lib/time-zones";
import type { CalendarEventStatus, DateRange } from "./calendar.types";

const DATE_ONLY_TIME_ZONE = "UTC";
const formatters = new Map<string, Intl.DateTimeFormat>();

// Los formateadores se reutilizan por zona horaria: crearlos en cada llamada es costoso.
function getFormatter(timeZone: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${timeZone}|${JSON.stringify(options)}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(DEFAULT_INTL_LOCALE, { ...options, timeZone });
    formatters.set(key, formatter);
  }
  return formatter;
}

const capitalize = (text: string) =>
  text.charAt(0).toLocaleUpperCase(DEFAULT_INTL_LOCALE) + text.slice(1);

// Las fechas sin hora (días de la grilla) se formatean en UTC para que no cambien de día.
const formatDateOnly = (isoDate: string, options: Intl.DateTimeFormatOptions) =>
  getFormatter(DATE_ONLY_TIME_ZONE, options).format(isoDateToUtcTime(isoDate));

export function formatMonthTitle(isoDate: string): string {
  return capitalize(formatDateOnly(isoDate, { month: "long", year: "numeric" }));
}

export function formatWeekTitle({ firstDate, lastDate }: DateRange): string {
  const { calendar } = getMessages();
  const sameMonth = firstDate.slice(0, 7) === lastDate.slice(0, 7);
  const range = sameMonth
    ? calendar.weekRangeSameMonth(
        formatDateOnly(firstDate, { day: "numeric" }),
        formatDateOnly(lastDate, { day: "numeric" }),
        formatDateOnly(lastDate, { month: "long", year: "numeric" }),
      )
    : calendar.weekRangeAcrossMonths(
        formatDateOnly(firstDate, {
          day: "numeric",
          month: "long",
          ...(firstDate.slice(0, 4) === lastDate.slice(0, 4) ? {} : { year: "numeric" }),
        }),
        formatDateOnly(lastDate, { day: "numeric", month: "long", year: "numeric" }),
      );
  return calendar.weekTitle(range);
}

export function formatDayNumber(isoDate: string): string {
  return formatDateOnly(isoDate, { day: "numeric" });
}

export function formatWeekdayName(isoDate: string, width: "short" | "long"): string {
  return capitalize(formatDateOnly(isoDate, { weekday: width }));
}

export function formatDayHeading(isoDate: string): string {
  return capitalize(formatDateOnly(isoDate, { weekday: "long", day: "numeric", month: "long" }));
}

export function formatLongDate(isoDate: string): string {
  return formatDateOnly(isoDate, { day: "numeric", month: "long", year: "numeric" });
}

export function formatTime(instant: string, timeZone: string): string {
  return getZonedDateTime(Date.parse(instant), timeZone).time;
}

export function formatEventDate(startsAt: string, timeZone: string): string {
  return capitalize(getFormatter(timeZone, { dateStyle: "full" }).format(Date.parse(startsAt)));
}

export function formatTimeRange(startsAt: string, endsAt: string, timeZone: string): string {
  const start = getZonedDateTime(Date.parse(startsAt), timeZone);
  const end = getZonedDateTime(Date.parse(endsAt), timeZone);
  const endLabel =
    end.date === start.date ? end.time : getMessages().calendar.endsNextDay(end.time);
  return `${start.time} – ${endLabel}`;
}

// Texto para recordatorios y avisos: "hoy a las 18:00" o "el 20 de diciembre a las 18:00".
export function formatStartMoment(startsAt: string, timeZone: string, today: string): string {
  const { calendar } = getMessages();
  const start = getZonedDateTime(Date.parse(startsAt), timeZone);
  return start.date === today
    ? calendar.reminderAtToday(start.time)
    : calendar.reminderAt(
        formatDateOnly(start.date, { day: "numeric", month: "long" }),
        start.time,
      );
}

export function formatStatusSuffix(status: CalendarEventStatus): string {
  return getMessages().calendar.statusSuffix[status];
}
