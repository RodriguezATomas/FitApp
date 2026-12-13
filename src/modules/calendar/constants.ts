import { MILLISECONDS_PER_HOUR, MILLISECONDS_PER_MINUTE } from "@/shared/lib/time-constants";

export const CALENDAR_PATH = "/calendar";
export const EVENTS_SEGMENT = "events";
export const NEW_SEGMENT = "new";
export const EDIT_SEGMENT = "edit";
export const CALENDAR_PROTECTED_PATHS: readonly string[] = [CALENDAR_PATH];

export const CALENDAR_VIEWS = ["month", "week"] as const;
export const DEFAULT_CALENDAR_VIEW = "month";
export const VIEW_QUERY_PARAM = "view";
export const DATE_QUERY_PARAM = "date";
export const CALENDAR_DATE_MIN = "2000-01-01";
export const CALENDAR_DATE_MAX = "2100-12-31";
export const CALENDAR_YEAR_MIN = 2000;
export const CALENDAR_YEAR_MAX = 2100;
export const DAYS_PER_WEEK = 7;
export const MONTHS_PER_YEAR = 12;
export const MONTH_CELL_MAX_VISIBLE_EVENTS = 3;
export const PERIOD_TITLE_ID = "calendar-period-title";

export const EVENT_STATUSES = ["pending", "done", "cancelled"] as const;
export const EVENT_TITLE_MAX_LENGTH = 100;
export const EVENT_LOCATION_MAX_LENGTH = 120;
export const EVENT_NOTES_MAX_LENGTH = 1000;
export const EVENT_DURATION_MIN_MINUTES = 5;
export const EVENT_DURATION_MAX_MINUTES = 1440;
export const EVENT_DURATION_OPTIONS_MINUTES: readonly number[] = [
  15, 30, 45, 60, 90, 120, 180, 240, 480, 1440,
];
export const DEFAULT_EVENT_DURATION_MINUTES = 60;
export const DEFAULT_EVENT_START_TIME = "18:00";
export const REMINDER_OPTIONS_MINUTES: readonly number[] = [0, 5, 10, 15, 30, 60, 120, 1440];
export const REMINDER_MAX_MINUTES = 10_080;
export const CALENDAR_MAX_EVENTS_PER_RANGE = 500;
export const UPCOMING_EVENTS_LIMIT = 3;
export const CALENDAR_WRITE_RATE_LIMIT_SCOPE = "calendar_write";

export const REMINDERS_API_PATH = "/api/reminders";
export const REMINDERS_MAX = 50;
// Se piden los recordatorios de las próximas horas para avisar a tiempo entre una consulta y otra.
export const REMINDER_LOOKAHEAD_MS = 12 * MILLISECONDS_PER_HOUR;
export const REMINDER_POLL_INTERVAL_MS = 5 * MILLISECONDS_PER_MINUTE;
export const REMINDER_MAX_TIMER_MS = MILLISECONDS_PER_MINUTE;
export const NOTIFIED_REMINDERS_STORAGE_KEY = "fitapp:notified-reminders";
export const NOTIFIED_REMINDERS_MAX_ENTRIES = 100;
export const SERVICE_WORKER_PATH = "/sw.js";
