import type { CALENDAR_VIEWS, EVENT_STATUSES } from "./constants";

export type CalendarView = (typeof CALENDAR_VIEWS)[number];
export type CalendarEventStatus = (typeof EVENT_STATUSES)[number];

export interface CalendarFilters {
  view: CalendarView;
  date: string;
}

export interface DateRange {
  firstDate: string;
  lastDate: string;
}

export interface CalendarDay {
  date: string;
  isToday: boolean;
  isInFocusedMonth: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  startsAt: string;
  endsAt: string;
  location: string | null;
  notes: string | null;
  status: CalendarEventStatus;
  routineId: string | null;
  routineName: string | null;
  reminderMinutesBefore: number | null;
}

export interface ActiveReminder {
  eventId: string;
  title: string;
  startsAt: string;
  endsAt: string;
  remindAt: string;
}

export interface EventRoutineOption {
  id: string;
  name: string;
}

export interface CalendarEventInput {
  title: string;
  startsAt: string;
  endsAt: string;
  location: string | null;
  routineId: string | null;
  reminderMinutesBefore: number | null;
  notes: string | null;
}
