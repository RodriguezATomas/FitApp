import { getMessages } from "@/i18n";
import { isValidIsoDate } from "@/shared/lib/dates";
import { MILLISECONDS_PER_MINUTE } from "@/shared/lib/time-constants";
import { TIME_OF_DAY_PATTERN, zonedDateTimeToInstant } from "@/shared/lib/time-zones";
import {
  isBlank,
  optionalInteger,
  optionalText,
  requiredInteger,
  requiredText,
  z,
} from "@/shared/validation";
import {
  CALENDAR_DATE_MAX,
  CALENDAR_DATE_MIN,
  CALENDAR_YEAR_MAX,
  CALENDAR_YEAR_MIN,
  EVENT_DURATION_MAX_MINUTES,
  EVENT_DURATION_MIN_MINUTES,
  EVENT_LOCATION_MAX_LENGTH,
  EVENT_NOTES_MAX_LENGTH,
  EVENT_STATUSES,
  EVENT_TITLE_MAX_LENGTH,
  REMINDER_MAX_MINUTES,
} from "./constants";
import type { CalendarEventInput } from "./calendar.types";

const { calendar: messages, common } = getMessages();

export const calendarEventIdSchema = z.uuid({ error: common.notFoundOrForbidden });
export const calendarEventStatusSchema = z.enum(EVENT_STATUSES, { error: messages.invalidStatus });

const eventDateSchema = z
  .string({ error: common.requiredField })
  .trim()
  .min(1, { error: common.requiredField, abort: true })
  .refine(isValidIsoDate, { error: messages.invalidDate, abort: true })
  .refine((date) => date >= CALENDAR_DATE_MIN && date <= CALENDAR_DATE_MAX, {
    error: messages.dateOutOfRange(CALENDAR_YEAR_MIN, CALENDAR_YEAR_MAX),
  });

const startTimeSchema = z
  .string({ error: common.requiredField })
  .trim()
  .min(1, { error: common.requiredField, abort: true })
  .regex(TIME_OF_DAY_PATTERN, { error: messages.invalidTime });

const optionalRoutineId = z.preprocess(
  (value) => (isBlank(value) ? null : String(value).trim()),
  z.uuid({ error: messages.invalidRoutine }).nullable(),
);

const eventValuesSchema = z.object({
  title: requiredText(EVENT_TITLE_MAX_LENGTH),
  date: eventDateSchema,
  startTime: startTimeSchema,
  durationMinutes: requiredInteger(EVENT_DURATION_MIN_MINUTES, EVENT_DURATION_MAX_MINUTES),
  location: optionalText(EVENT_LOCATION_MAX_LENGTH),
  routineId: optionalRoutineId,
  reminderMinutesBefore: optionalInteger(0, REMINDER_MAX_MINUTES),
  notes: optionalText(EVENT_NOTES_MAX_LENGTH),
});

// La fecha y la hora se interpretan en la zona horaria del perfil y se guardan como instantes UTC.
export function createCalendarEventSchema(timeZone: string) {
  return eventValuesSchema
    .superRefine((values, context) => {
      const { resolution } = zonedDateTimeToInstant(values.date, values.startTime, timeZone);
      if (resolution === "skipped") {
        context.addIssue({ code: "custom", path: ["startTime"], message: messages.skippedTime });
      }
    })
    .transform((values): CalendarEventInput => {
      const { instantMs } = zonedDateTimeToInstant(values.date, values.startTime, timeZone);
      return {
        title: values.title,
        startsAt: new Date(instantMs).toISOString(),
        endsAt: new Date(
          instantMs + values.durationMinutes * MILLISECONDS_PER_MINUTE,
        ).toISOString(),
        location: values.location,
        routineId: values.routineId,
        reminderMinutesBefore: values.reminderMinutesBefore,
        notes: values.notes,
      };
    });
}
