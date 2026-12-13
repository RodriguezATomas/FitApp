import Link from "next/link";
import { getMessages } from "@/i18n";
import { routineDetailPath } from "@/modules/routines";
import { formatEventDate, formatTimeRange } from "../calendar-format";
import type { CalendarEvent } from "../calendar.types";
import { EventStatusBadge } from "./event-status-badge";

export function EventDetails({ event, timeZone }: { event: CalendarEvent; timeZone: string }) {
  const { calendar } = getMessages();
  const rows: Array<{ label: string; value: React.ReactNode }> = [
    { label: calendar.detailDate, value: formatEventDate(event.startsAt, timeZone) },
    { label: calendar.detailTime, value: formatTimeRange(event.startsAt, event.endsAt, timeZone) },
    { label: calendar.detailStatus, value: <EventStatusBadge status={event.status} /> },
  ];
  if (event.location) rows.push({ label: calendar.detailLocation, value: event.location });
  if (event.routineId && event.routineName) {
    rows.push({
      label: calendar.detailRoutine,
      value: (
        <Link href={routineDetailPath(event.routineId)} className="text-primary underline">
          {event.routineName}
        </Link>
      ),
    });
  }
  rows.push({
    label: calendar.detailReminder,
    value:
      event.reminderMinutesBefore === null
        ? calendar.noReminderOption
        : calendar.reminderOption(event.reminderMinutesBefore),
  });
  if (event.notes) {
    rows.push({
      label: calendar.detailNotes,
      value: <span className="whitespace-pre-line">{event.notes}</span>,
    });
  }
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[max-content_1fr]">
      {rows.map((row) => (
        <div key={row.label} className="contents">
          <dt className="text-muted text-sm font-medium">{row.label}</dt>
          <dd className="break-words">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
