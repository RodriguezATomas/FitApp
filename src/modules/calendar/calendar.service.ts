import "server-only";
import { cache } from "react";
import { getUserTimeZone } from "@/modules/profile/server";
import { getTodayInTimeZone, shiftIsoDate } from "@/shared/lib/dates";
import { startOfZonedDay } from "@/shared/lib/time-zones";
import { logServerError } from "@/shared/lib/server";
import { ServiceError } from "@/shared/lib/service-error";
import { assertWithinRateLimit } from "@/shared/security/server";
import { createServerSupabaseClient, toServiceError } from "@/shared/supabase/server";
import type { Tables } from "@/shared/supabase";
import { groupEventsByStartDay } from "./calendar-events";
import { parseCalendarFilters } from "./calendar-filters";
import { getVisibleRange, listDays } from "./calendar-grid";
import {
  CALENDAR_MAX_EVENTS_PER_RANGE,
  CALENDAR_WRITE_RATE_LIMIT_SCOPE,
  REMINDER_LOOKAHEAD_MS,
  REMINDERS_MAX,
} from "./constants";
import type {
  ActiveReminder,
  CalendarEvent,
  CalendarEventInput,
  CalendarEventStatus,
} from "./calendar.types";

const EVENT_COLUMNS =
  "id, title, starts_at, ends_at, location, notes, status, routine_id, reminder_minutes_before, routine:routines(name)";

type CalendarEventRow = Pick<
  Tables<"calendar_events">,
  | "id"
  | "title"
  | "starts_at"
  | "ends_at"
  | "location"
  | "notes"
  | "status"
  | "routine_id"
  | "reminder_minutes_before"
> & { routine: { name: string } | null };

function mapCalendarEvent(row: CalendarEventRow): CalendarEvent {
  return {
    id: row.id,
    title: row.title,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    location: row.location,
    notes: row.notes,
    status: row.status,
    routineId: row.routine_id,
    routineName: row.routine?.name ?? null,
    reminderMinutesBefore: row.reminder_minutes_before,
  };
}

function toEventColumns(input: CalendarEventInput) {
  return {
    title: input.title,
    starts_at: input.startsAt,
    ends_at: input.endsAt,
    location: input.location,
    routine_id: input.routineId,
    reminder_minutes_before: input.reminderMinutesBefore,
    notes: input.notes,
  };
}

const toIso = (instantMs: number) => new Date(instantMs).toISOString();

// Trae los eventos que se superponen con el rango; uno extra indica que el límite dejó eventos afuera.
export async function listEventsInRange(fromMs: number, toMs: number) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("calendar_events")
    .select(EVENT_COLUMNS)
    .lt("starts_at", toIso(toMs))
    .gt("ends_at", toIso(fromMs))
    .order("starts_at", { ascending: true })
    .limit(CALENDAR_MAX_EVENTS_PER_RANGE + 1);
  if (error) throw toServiceError(error);
  return {
    events: data.slice(0, CALENDAR_MAX_EVENTS_PER_RANGE).map(mapCalendarEvent),
    isTruncated: data.length > CALENDAR_MAX_EVENTS_PER_RANGE,
  };
}

export async function listUpcomingEvents(nowMs: number, limit: number): Promise<CalendarEvent[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("calendar_events")
    .select(EVENT_COLUMNS)
    .eq("status", "pending")
    .gt("ends_at", toIso(nowMs))
    .order("starts_at", { ascending: true })
    .limit(limit);
  if (error) throw toServiceError(error);
  return data.map(mapCalendarEvent);
}

export const getCalendarEvent = cache(async (eventId: string): Promise<CalendarEvent | null> => {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("calendar_events")
    .select(EVENT_COLUMNS)
    .eq("id", eventId)
    .maybeSingle();
  if (error) throw toServiceError(error);
  return data ? mapCalendarEvent(data) : null;
});

export async function createCalendarEvent(input: CalendarEventInput): Promise<string> {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, CALENDAR_WRITE_RATE_LIMIT_SCOPE);
  const { data, error } = await supabase
    .from("calendar_events")
    .insert(toEventColumns(input))
    .select("id")
    .single();
  if (error) throw toServiceError(error);
  return data.id;
}

export async function updateCalendarEvent(eventId: string, input: CalendarEventInput) {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, CALENDAR_WRITE_RATE_LIMIT_SCOPE);
  const { data, error } = await supabase
    .from("calendar_events")
    .update(toEventColumns(input))
    .eq("id", eventId)
    .select("id")
    .maybeSingle();
  if (error) throw toServiceError(error);
  if (!data) throw new ServiceError("not_found");
}

export async function setCalendarEventStatus(eventId: string, status: CalendarEventStatus) {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, CALENDAR_WRITE_RATE_LIMIT_SCOPE);
  const { data, error } = await supabase
    .from("calendar_events")
    .update({ status })
    .eq("id", eventId)
    .select("id")
    .maybeSingle();
  if (error) throw toServiceError(error);
  if (!data) throw new ServiceError("not_found");
}

// Devuelve la fecha del evento borrado para volver al calendario en ese período.
export async function deleteCalendarEvent(eventId: string): Promise<string> {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, CALENDAR_WRITE_RATE_LIMIT_SCOPE);
  const { data, error } = await supabase
    .from("calendar_events")
    .delete()
    .eq("id", eventId)
    .select("starts_at")
    .maybeSingle();
  if (error) throw toServiceError(error);
  if (!data) throw new ServiceError("not_found");
  return data.starts_at;
}

// La base reemplaza el valor por su propia hora; confirmarlo en un dispositivo lo oculta en todos.
export async function acknowledgeReminder(eventId: string): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, CALENDAR_WRITE_RATE_LIMIT_SCOPE);
  const { data, error } = await supabase
    .from("calendar_events")
    .update({ reminder_acknowledged_at: new Date().toISOString() })
    .eq("id", eventId)
    .not("remind_at", "is", null)
    .select("id")
    .maybeSingle();
  if (error) throw toServiceError(error);
  if (!data) throw new ServiceError("not_found");
}

export async function listActiveReminders(nowMs: number): Promise<ActiveReminder[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("calendar_events")
    .select("id, title, starts_at, ends_at, remind_at")
    .not("remind_at", "is", null)
    .is("reminder_acknowledged_at", null)
    .lte("remind_at", toIso(nowMs + REMINDER_LOOKAHEAD_MS))
    .gt("ends_at", toIso(nowMs))
    .order("remind_at", { ascending: true })
    .limit(REMINDERS_MAX);
  if (error) throw toServiceError(error);
  return data.flatMap((row) =>
    row.remind_at
      ? [
          {
            eventId: row.id,
            title: row.title,
            startsAt: row.starts_at,
            endsAt: row.ends_at,
            remindAt: row.remind_at,
          },
        ]
      : [],
  );
}

export async function hasUpcomingReminders(nowMs: number): Promise<boolean> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("calendar_events")
    .select("id")
    .not("remind_at", "is", null)
    .gt("ends_at", toIso(nowMs))
    .limit(1);
  if (error) throw toServiceError(error);
  return data.length > 0;
}

// Arma lo que muestra la página del calendario a partir de los parámetros de la URL.
export async function getCalendarOverview(
  searchParams: Record<string, string | string[] | undefined>,
) {
  const timeZone = await getUserTimeZone();
  const nowMs = Date.now();
  const today = getTodayInTimeZone(timeZone, new Date(nowMs));
  const filters = parseCalendarFilters(searchParams, today);
  const range = getVisibleRange(filters.view, filters.date);
  const [{ events, isTruncated }, showNotificationSettings] = await Promise.all([
    listEventsInRange(
      startOfZonedDay(range.firstDate, timeZone),
      startOfZonedDay(shiftIsoDate(range.lastDate, 1), timeZone),
    ),
    hasUpcomingReminders(nowMs),
  ]);
  return {
    timeZone,
    today,
    filters,
    range,
    days: listDays(range, today, filters.date),
    eventsByDay: groupEventsByStartDay(events, timeZone),
    isTruncated,
    showNotificationSettings,
  };
}

export async function getUpcomingEventsOverview(limit: number) {
  const timeZone = await getUserTimeZone();
  const nowMs = Date.now();
  return {
    timeZone,
    today: getTodayInTimeZone(timeZone, new Date(nowMs)),
    events: await listUpcomingEvents(nowMs, limit),
  };
}

// El layout no debe fallar por los recordatorios: ante un error se muestran vacíos y se reintenta en el cliente.
export async function getReminderCenterData() {
  const timeZone = await getUserTimeZone();
  try {
    return { timeZone, reminders: await listActiveReminders(Date.now()) };
  } catch (error) {
    logServerError("getReminderCenterData", error);
    return { timeZone, reminders: [] };
  }
}
