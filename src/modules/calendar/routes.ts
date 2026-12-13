import {
  CALENDAR_PATH,
  DATE_QUERY_PARAM,
  DEFAULT_CALENDAR_VIEW,
  EDIT_SEGMENT,
  EVENTS_SEGMENT,
  NEW_SEGMENT,
  VIEW_QUERY_PARAM,
} from "./constants";
import type { CalendarFilters } from "./calendar.types";

export function calendarPath(filters: Partial<CalendarFilters> = {}): string {
  const params = new URLSearchParams();
  if (filters.view && filters.view !== DEFAULT_CALENDAR_VIEW) {
    params.set(VIEW_QUERY_PARAM, filters.view);
  }
  if (filters.date) params.set(DATE_QUERY_PARAM, filters.date);
  const query = params.toString();
  return query ? `${CALENDAR_PATH}?${query}` : CALENDAR_PATH;
}

export function newEventPath(date?: string): string {
  const path = `${CALENDAR_PATH}/${EVENTS_SEGMENT}/${NEW_SEGMENT}`;
  return date ? `${path}?${DATE_QUERY_PARAM}=${date}` : path;
}

export const eventDetailPath = (eventId: string) => `${CALENDAR_PATH}/${EVENTS_SEGMENT}/${eventId}`;
export const eventEditPath = (eventId: string) => `${eventDetailPath(eventId)}/${EDIT_SEGMENT}`;
