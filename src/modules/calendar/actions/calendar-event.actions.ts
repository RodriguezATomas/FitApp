"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getMessages } from "@/i18n";
import { getAuthorizedUser } from "@/modules/auth/server";
import { getUserTimeZone } from "@/modules/profile/server";
import {
  errorState,
  successState,
  validationErrorState,
  type ActionState,
} from "@/shared/lib/action-state";
import { formDataToRecord } from "@/shared/lib/form-validation";
import { logServerError, toActionErrorState } from "@/shared/lib/server";
import { isServiceError } from "@/shared/lib/service-error";
import { getZonedDateTime } from "@/shared/lib/time-zones";
import { getTrimmedString } from "@/shared/validation";
import {
  calendarEventIdSchema,
  calendarEventStatusSchema,
  createCalendarEventSchema,
} from "../calendar.schemas";
import {
  acknowledgeReminder,
  createCalendarEvent,
  deleteCalendarEvent,
  setCalendarEventStatus,
  updateCalendarEvent,
} from "../calendar.service";
import { CALENDAR_PATH } from "../constants";
import { calendarPath, eventDetailPath } from "../routes";

const EVENT_ID_FIELD = "eventId";
const STATUS_FIELD = "status";
// Revalida la grilla, el detalle y el panel de inicio, que muestra los próximos eventos.
const PATHS_TO_REVALIDATE = [CALENDAR_PATH, "/dashboard"];

function readEventId(formData: FormData) {
  return calendarEventIdSchema.safeParse(getTrimmedString(formData, EVENT_ID_FIELD));
}

function sessionExpiredState(): ActionState {
  return errorState(getMessages().common.sessionExpired);
}

function revalidateCalendar() {
  PATHS_TO_REVALIDATE.forEach((path) => revalidatePath(path, "layout"));
}

async function parseEventValues(formData: FormData) {
  return createCalendarEventSchema(await getUserTimeZone()).safeParse(formDataToRecord(formData));
}

export async function createCalendarEventAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!(await getAuthorizedUser())) return sessionExpiredState();
  let eventId: string;
  try {
    const parsed = await parseEventValues(formData);
    if (!parsed.success) {
      return validationErrorState(getMessages().common.formHasErrors, parsed.error);
    }
    eventId = await createCalendarEvent(parsed.data);
  } catch (error) {
    return toActionErrorState("createCalendarEvent", error);
  }
  revalidateCalendar();
  redirect(eventDetailPath(eventId));
}

export async function updateCalendarEventAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const eventId = readEventId(formData);
  if (!eventId.success) return errorState(getMessages().common.notFoundOrForbidden);
  if (!(await getAuthorizedUser())) return sessionExpiredState();
  try {
    const parsed = await parseEventValues(formData);
    if (!parsed.success) {
      return validationErrorState(getMessages().common.formHasErrors, parsed.error);
    }
    await updateCalendarEvent(eventId.data, parsed.data);
  } catch (error) {
    return toActionErrorState("updateCalendarEvent", error);
  }
  revalidateCalendar();
  redirect(eventDetailPath(eventId.data));
}

export async function setCalendarEventStatusAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const eventId = readEventId(formData);
  const status = calendarEventStatusSchema.safeParse(getTrimmedString(formData, STATUS_FIELD));
  if (!eventId.success) return errorState(getMessages().common.notFoundOrForbidden);
  if (!status.success) return errorState(getMessages().calendar.invalidStatus);
  if (!(await getAuthorizedUser())) return sessionExpiredState();
  try {
    await setCalendarEventStatus(eventId.data, status.data);
  } catch (error) {
    return toActionErrorState("setCalendarEventStatus", error);
  }
  revalidateCalendar();
  return successState(getMessages().calendar.statusUpdated);
}

export async function deleteCalendarEventAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const eventId = readEventId(formData);
  if (!eventId.success) return errorState(getMessages().common.notFoundOrForbidden);
  if (!(await getAuthorizedUser())) return sessionExpiredState();
  let startsAt: string;
  try {
    startsAt = await deleteCalendarEvent(eventId.data);
  } catch (error) {
    return toActionErrorState("deleteCalendarEvent", error);
  }
  revalidateCalendar();
  const { date } = getZonedDateTime(Date.parse(startsAt), await getUserTimeZone());
  redirect(calendarPath({ date }));
}

export async function acknowledgeReminderAction(eventId: string): Promise<{ ok: boolean }> {
  const parsedId = calendarEventIdSchema.safeParse(eventId);
  if (!parsedId.success || !(await getAuthorizedUser())) return { ok: false };
  try {
    await acknowledgeReminder(parsedId.data);
  } catch (error) {
    if (!isServiceError(error)) logServerError("acknowledgeReminder", error);
    return { ok: false };
  }
  return { ok: true };
}
