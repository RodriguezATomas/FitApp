import { isValidIsoDate } from "@/shared/lib/dates";
import {
  CALENDAR_DATE_MAX,
  CALENDAR_DATE_MIN,
  CALENDAR_VIEWS,
  DATE_QUERY_PARAM,
  DEFAULT_CALENDAR_VIEW,
  VIEW_QUERY_PARAM,
} from "./constants";
import type { CalendarFilters, CalendarView } from "./calendar.types";

type SearchParams = Record<string, string | string[] | undefined>;

const readFirst = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

// Un valor inválido en la URL no es un error: se usa el valor por defecto.
export function readCalendarDate(value: string | string[] | undefined, today: string): string {
  const date = readFirst(value);
  return date && isValidIsoDate(date) && date >= CALENDAR_DATE_MIN && date <= CALENDAR_DATE_MAX
    ? date
    : today;
}

export function parseCalendarFilters(searchParams: SearchParams, today: string): CalendarFilters {
  const view = readFirst(searchParams[VIEW_QUERY_PARAM]);
  return {
    view: CALENDAR_VIEWS.includes(view as CalendarView)
      ? (view as CalendarView)
      : DEFAULT_CALENDAR_VIEW,
    date: readCalendarDate(searchParams[DATE_QUERY_PARAM], today),
  };
}
