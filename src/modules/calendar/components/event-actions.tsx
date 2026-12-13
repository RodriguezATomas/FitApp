"use client";

import { useActionState, useEffect, useRef } from "react";
import { getMessages } from "@/i18n";
import { INITIAL_ACTION_STATE } from "@/shared/lib/action-state";
import { ButtonLink, ConfirmActionForm, FormMessage, SubmitButton } from "@/shared/ui";
import {
  deleteCalendarEventAction,
  setCalendarEventStatusAction,
} from "../actions/calendar-event.actions";
import type { CalendarEvent, CalendarEventStatus } from "../calendar.types";
import { eventEditPath } from "../routes";

function StatusButton({
  eventId,
  status,
  label,
}: {
  eventId: string;
  status: CalendarEventStatus;
  label: string;
}) {
  const { calendar } = getMessages();
  const [state, formAction] = useActionState(setCalendarEventStatusAction, INITIAL_ACTION_STATE);
  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="status" value={status} />
      <SubmitButton variant="secondary" pendingLabel={calendar.updating}>
        {label}
      </SubmitButton>
      {state.status === "error" && <FormMessage state={state} />}
    </form>
  );
}

export function EventActions({ event }: { event: CalendarEvent }) {
  const { calendar, common } = getMessages();
  const isPending = event.status === "pending";
  const actionsRef = useRef<HTMLDivElement>(null);
  const previousStatusRef = useRef(event.status);

  // Al cancelar desaparece el botón que tenía el foco: se lo devolvemos al botón de estado.
  useEffect(() => {
    if (previousStatusRef.current === event.status) return;
    previousStatusRef.current = event.status;
    if (document.activeElement === document.body) {
      actionsRef.current?.querySelector<HTMLButtonElement>("button[type=submit]")?.focus();
    }
  }, [event.status]);

  return (
    <div ref={actionsRef} className="flex flex-wrap items-start gap-2">
      <ButtonLink href={eventEditPath(event.id)}>{common.edit}</ButtonLink>
      {/* El mismo botón cambia de texto, así el foco no se pierde al cambiar el estado. */}
      <StatusButton
        eventId={event.id}
        status={isPending ? "done" : "pending"}
        label={isPending ? calendar.markDone : calendar.markPending}
      />
      {isPending && (
        <ConfirmActionForm
          action={setCalendarEventStatusAction}
          hiddenFields={{ eventId: event.id, status: "cancelled" }}
          triggerLabel={calendar.cancelEvent}
          triggerVariant="secondary"
          title={calendar.cancelEventTitle}
          description={calendar.cancelEventDescription}
          confirmLabel={calendar.cancelEvent}
          pendingLabel={calendar.cancelling}
          cancelLabel={calendar.keepEvent}
        />
      )}
      <ConfirmActionForm
        action={deleteCalendarEventAction}
        hiddenFields={{ eventId: event.id }}
        triggerLabel={calendar.deleteEvent}
        title={calendar.deleteEventTitle}
        description={calendar.deleteEventDescription(event.title)}
        confirmLabel={common.delete}
        pendingLabel={calendar.deleting}
        cancelLabel={common.cancel}
      />
    </div>
  );
}
