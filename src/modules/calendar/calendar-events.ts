import { MILLISECONDS_PER_MINUTE } from "@/shared/lib/time-constants";
import { getZonedDateTime } from "@/shared/lib/time-zones";
import { DEFAULT_EVENT_DURATION_MINUTES, DEFAULT_EVENT_START_TIME } from "./constants";
import type { CalendarEvent } from "./calendar.types";

export interface EventFormValues {
  title: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  location: string;
  routineId: string;
  reminderMinutesBefore: string;
  notes: string;
}

// Cada evento se lista en el día local en que empieza.
export function groupEventsByStartDay(
  events: CalendarEvent[],
  timeZone: string,
): Map<string, CalendarEvent[]> {
  const eventsByDay = new Map<string, CalendarEvent[]>();
  events.forEach((event) => {
    const { date } = getZonedDateTime(Date.parse(event.startsAt), timeZone);
    eventsByDay.set(date, [...(eventsByDay.get(date) ?? []), event]);
  });
  return eventsByDay;
}

export function getEventDurationMinutes(event: Pick<CalendarEvent, "startsAt" | "endsAt">): number {
  return Math.round(
    (Date.parse(event.endsAt) - Date.parse(event.startsAt)) / MILLISECONDS_PER_MINUTE,
  );
}

export function toEventFormValues(event: CalendarEvent, timeZone: string): EventFormValues {
  const start = getZonedDateTime(Date.parse(event.startsAt), timeZone);
  return {
    title: event.title,
    date: start.date,
    startTime: start.time,
    durationMinutes: getEventDurationMinutes(event),
    location: event.location ?? "",
    routineId: event.routineId ?? "",
    reminderMinutesBefore:
      event.reminderMinutesBefore === null ? "" : String(event.reminderMinutesBefore),
    notes: event.notes ?? "",
  };
}

export function emptyEventFormValues(date: string): EventFormValues {
  return {
    title: "",
    date,
    startTime: DEFAULT_EVENT_START_TIME,
    durationMinutes: DEFAULT_EVENT_DURATION_MINUTES,
    location: "",
    routineId: "",
    reminderMinutesBefore: "",
    notes: "",
  };
}

// Si un valor guardado no está entre las opciones comunes, se agrega para no perderlo al editar.
export function withCurrentOption(options: readonly number[], current: number | null): number[] {
  return current === null || options.includes(current)
    ? [...options]
    : [...options, current].sort((first, second) => first - second);
}
