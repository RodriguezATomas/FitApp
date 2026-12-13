"use client";

import { useMemo, useState } from "react";
import { getMessages } from "@/i18n";
import {
  ButtonLink,
  FormErrorSummary,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
  useValidatedAction,
} from "@/shared/ui";
import {
  createCalendarEventAction,
  updateCalendarEventAction,
} from "../actions/calendar-event.actions";
import { withCurrentOption, type EventFormValues } from "../calendar-events";
import { createCalendarEventSchema } from "../calendar.schemas";
import type { EventRoutineOption } from "../calendar.types";
import {
  CALENDAR_DATE_MAX,
  CALENDAR_DATE_MIN,
  EVENT_DURATION_OPTIONS_MINUTES,
  EVENT_LOCATION_MAX_LENGTH,
  EVENT_NOTES_MAX_LENGTH,
  EVENT_TITLE_MAX_LENGTH,
  REMINDER_OPTIONS_MINUTES,
} from "../constants";
import { BrowserNotificationControl } from "./browser-notification-control";

type EventFormProps = {
  timeZone: string;
  values: EventFormValues;
  routines: EventRoutineOption[];
  cancelHref: string;
} & ({ mode: "create" } | { mode: "edit"; eventId: string });

export function EventForm(props: EventFormProps) {
  const { calendar, common } = getMessages();
  const { timeZone, values, routines, cancelHref } = props;
  const schema = useMemo(() => createCalendarEventSchema(timeZone), [timeZone]);
  const [hasReminder, setHasReminder] = useState(values.reminderMinutesBefore !== "");
  const { formRef, state, isPending, hasClientErrors, fieldErrors, handleInput, handleSubmit } =
    useValidatedAction({
      action: props.mode === "create" ? createCalendarEventAction : updateCalendarEventAction,
      schema,
    });
  const durationOptions = withCurrentOption(EVENT_DURATION_OPTIONS_MINUTES, values.durationMinutes);
  const reminderOptions = withCurrentOption(
    REMINDER_OPTIONS_MINUTES,
    values.reminderMinutesBefore === "" ? null : Number(values.reminderMinutesBefore),
  );

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onInput={handleInput}
      noValidate
      className="@container space-y-4"
    >
      <FormErrorSummary
        state={state}
        hasClientErrors={hasClientErrors}
        clientErrorMessage={common.formHasErrors}
      />
      {props.mode === "edit" && <input type="hidden" name="eventId" value={props.eventId} />}
      <TextField
        id="event-title"
        name="title"
        label={calendar.titleLabel}
        hint={calendar.titleHint}
        defaultValue={values.title}
        maxLength={EVENT_TITLE_MAX_LENGTH}
        required
        errors={fieldErrors.title}
      />
      <div className="grid gap-4 @md:grid-cols-3">
        <TextField
          id="event-date"
          name="date"
          type="date"
          label={calendar.dateLabel}
          defaultValue={values.date}
          min={CALENDAR_DATE_MIN}
          max={CALENDAR_DATE_MAX}
          required
          errors={fieldErrors.date}
        />
        <TextField
          id="event-start-time"
          name="startTime"
          type="time"
          label={calendar.startTimeLabel}
          hint={calendar.startTimeHint(timeZone.replaceAll("_", " "))}
          defaultValue={values.startTime}
          required
          errors={fieldErrors.startTime}
        />
        <SelectField
          id="event-duration"
          name="durationMinutes"
          label={calendar.durationLabel}
          defaultValue={String(values.durationMinutes)}
          required
          errors={fieldErrors.durationMinutes}
        >
          {durationOptions.map((minutes) => (
            <option key={minutes} value={minutes}>
              {calendar.durationOption(minutes)}
            </option>
          ))}
        </SelectField>
      </div>
      <div className="grid gap-4 @md:grid-cols-2">
        <TextField
          id="event-location"
          name="location"
          label={calendar.locationLabel}
          optionalLabel={common.optional}
          defaultValue={values.location}
          maxLength={EVENT_LOCATION_MAX_LENGTH}
          errors={fieldErrors.location}
        />
        {routines.length > 0 && (
          <SelectField
            id="event-routine"
            name="routineId"
            label={calendar.routineLabel}
            optionalLabel={common.optional}
            hint={calendar.routineHint}
            defaultValue={values.routineId}
            errors={fieldErrors.routineId}
          >
            <option value="">{calendar.noRoutineOption}</option>
            {routines.map((routine) => (
              <option key={routine.id} value={routine.id}>
                {routine.name}
              </option>
            ))}
          </SelectField>
        )}
      </div>
      <SelectField
        id="event-reminder"
        name="reminderMinutesBefore"
        label={calendar.reminderLabel}
        optionalLabel={common.optional}
        hint={calendar.reminderHint}
        defaultValue={values.reminderMinutesBefore}
        onChange={(event) => setHasReminder(event.currentTarget.value !== "")}
        errors={fieldErrors.reminderMinutesBefore}
      >
        <option value="">{calendar.noReminderOption}</option>
        {reminderOptions.map((minutes) => (
          <option key={minutes} value={minutes}>
            {calendar.reminderOption(minutes)}
          </option>
        ))}
      </SelectField>
      {hasReminder && (
        <div className="border-border bg-background rounded-lg border p-3">
          <BrowserNotificationControl />
        </div>
      )}
      <TextAreaField
        id="event-notes"
        name="notes"
        label={calendar.notesLabel}
        optionalLabel={common.optional}
        defaultValue={values.notes}
        maxLength={EVENT_NOTES_MAX_LENGTH}
        errors={fieldErrors.notes}
      />
      <div className="flex flex-col-reverse gap-2 @sm:flex-row @sm:justify-end">
        <ButtonLink href={cancelHref} variant="secondary">
          {common.cancel}
        </ButtonLink>
        <SubmitButton isPending={isPending} pendingLabel={common.saving}>
          {props.mode === "create" ? calendar.createSubmit : calendar.saveSubmit}
        </SubmitButton>
      </div>
    </form>
  );
}
