import Link from "next/link";
import { getMessages } from "@/i18n";
import { ButtonLink, Card } from "@/shared/ui";
import { formatStartMoment } from "../calendar-format";
import type { CalendarEvent } from "../calendar.types";
import { CALENDAR_PATH } from "../constants";
import { eventDetailPath } from "../routes";

export function UpcomingEvents({
  events,
  timeZone,
  today,
}: {
  events: CalendarEvent[];
  timeZone: string;
  today: string;
}) {
  const { calendar } = getMessages();
  return (
    <Card>
      <h2 className="text-lg font-semibold">{calendar.upcomingTitle}</h2>
      {events.length === 0 ? (
        <p className="text-muted mt-2">{calendar.upcomingEmpty}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {events.map((event) => (
            <li key={event.id}>
              <Link
                href={eventDetailPath(event.id)}
                className="hover:bg-surface-raised block rounded-lg p-2"
              >
                <span className="block font-medium">{event.title}</span>
                <span className="text-muted text-sm">
                  {formatStartMoment(event.startsAt, timeZone, today)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <ButtonLink href={CALENDAR_PATH} variant="secondary" className="mt-4">
        {calendar.openCalendar}
      </ButtonLink>
    </Card>
  );
}
