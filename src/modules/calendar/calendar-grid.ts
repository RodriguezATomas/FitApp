import { daysBetweenIsoDates, isoDateToUtcTime, shiftIsoDate } from "@/shared/lib/dates";
import { CALENDAR_DATE_MAX, CALENDAR_DATE_MIN, DAYS_PER_WEEK, MONTHS_PER_YEAR } from "./constants";
import type { CalendarDay, CalendarView, DateRange } from "./calendar.types";

const MONDAY_OFFSET = 6;
const ISO_MONTH_PREFIX_LENGTH = 7;

const padTwoDigits = (value: number) => String(value).padStart(2, "0");

// 0 = lunes: la semana empieza el lunes, como en la norma ISO 8601.
export function getWeekdayIndex(isoDate: string): number {
  return (new Date(isoDateToUtcTime(isoDate)).getUTCDay() + MONDAY_OFFSET) % DAYS_PER_WEEK;
}

export function startOfWeek(isoDate: string): string {
  return shiftIsoDate(isoDate, -getWeekdayIndex(isoDate));
}

export function startOfMonth(isoDate: string): string {
  return `${isoDate.slice(0, ISO_MONTH_PREFIX_LENGTH)}-01`;
}

export function shiftMonths(isoDate: string, months: number): string {
  const [year, month] = isoDate.split("-").map(Number);
  const totalMonths = year * MONTHS_PER_YEAR + (month - 1) + months;
  const shiftedYear = Math.floor(totalMonths / MONTHS_PER_YEAR);
  const shiftedMonth = (totalMonths % MONTHS_PER_YEAR) + 1;
  return `${shiftedYear}-${padTwoDigits(shiftedMonth)}-01`;
}

export function endOfMonth(isoDate: string): string {
  return shiftIsoDate(shiftMonths(isoDate, 1), -1);
}

export function isMonthOf(isoDate: string, focusedDate: string): boolean {
  return (
    isoDate.slice(0, ISO_MONTH_PREFIX_LENGTH) === focusedDate.slice(0, ISO_MONTH_PREFIX_LENGTH)
  );
}

export function getVisibleRange(view: CalendarView, date: string): DateRange {
  if (view === "week") {
    const firstDate = startOfWeek(date);
    return { firstDate, lastDate: shiftIsoDate(firstDate, DAYS_PER_WEEK - 1) };
  }
  return {
    firstDate: startOfWeek(startOfMonth(date)),
    lastDate: shiftIsoDate(startOfWeek(endOfMonth(date)), DAYS_PER_WEEK - 1),
  };
}

export function listDays(range: DateRange, today: string, focusedDate: string): CalendarDay[] {
  const dayCount = daysBetweenIsoDates(range.firstDate, range.lastDate) + 1;
  return Array.from({ length: dayCount }, (_, index) => {
    const date = shiftIsoDate(range.firstDate, index);
    return { date, isToday: date === today, isInFocusedMonth: isMonthOf(date, focusedDate) };
  });
}

export function chunkWeeks(days: CalendarDay[]): CalendarDay[][] {
  return Array.from({ length: Math.ceil(days.length / DAYS_PER_WEEK) }, (_, index) =>
    days.slice(index * DAYS_PER_WEEK, (index + 1) * DAYS_PER_WEEK),
  );
}

// Fuera del rango permitido no se ofrece navegar, para no pedir fechas que la base rechaza.
export function getAdjacentDates(
  view: CalendarView,
  date: string,
): { previous: string | null; next: string | null } {
  const previous =
    view === "week" ? shiftIsoDate(startOfWeek(date), -DAYS_PER_WEEK) : shiftMonths(date, -1);
  const next =
    view === "week" ? shiftIsoDate(startOfWeek(date), DAYS_PER_WEEK) : shiftMonths(date, 1);
  const previousLastDate =
    view === "week" ? shiftIsoDate(previous, DAYS_PER_WEEK - 1) : endOfMonth(previous);
  return {
    previous:
      previousLastDate < CALENDAR_DATE_MIN
        ? null
        : previous < CALENDAR_DATE_MIN
          ? CALENDAR_DATE_MIN
          : previous,
    next: next <= CALENDAR_DATE_MAX ? next : null,
  };
}
