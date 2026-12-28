import Link from "next/link";
import { getMessages } from "@/i18n";
import { classNames } from "@/shared/lib/class-names";
import { formatDayHeading, formatTimeRange } from "../calendar-format";
import type { CalendarDay, CalendarEvent } from "../calendar.types";
import { PERIOD_TITLE_ID } from "../constants";
import { eventDetailPath, newEventPath } from "../routes";
import { EventStatusBadge } from "./event-status-badge";

export function WeekView({
  days,
  eventsByDay,
  timeZone,
}: {
  days: CalendarDay[];
  eventsByDay: Map<string, CalendarEvent[]>;
  timeZone: string;
}) {
  const { calendar } = getMessages();
  return (
    <div className="@container">
      <ol aria-labelledby={PERIOD_TITLE_ID} className="grid gap-3 @4xl:grid-cols-7">
        {days.map((day) => {
          const events = eventsByDay.get(day.date) ?? [];
          const heading = formatDayHeading(day.date);
          return (
            <li
              key={day.date}
              aria-current={day.isToday ? "date" : undefined}
              className={classNames(
                "border-border bg-surface flex flex-col rounded-xl border p-3",
                day.isToday && "border-primary border-2",
              )}
            >
              <h3 className="text-sm font-semibold">
                <time dateTime={day.date}>{heading}</time>
                {day.isToday && <span className="text-primary"> {calendar.todaySuffix}</span>}
              </h3>
              {events.length === 0 ? (
                <p className="text-muted mt-2 text-sm">{calendar.noEventsDay}</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {events.map((event) => (
                    <li key={event.id}>
                      <Link
                        href={eventDetailPath(event.id)}
                        className="border-border hover:bg-surface-raised block rounded-lg border p-2 text-sm"
                      >
                        <span className="block font-semibold">
                          {formatTimeRange(event.startsAt, event.endsAt, timeZone)}
                        </span>
                        <span
                          className={classNames(
                            "block break-words",
                            event.status === "cancelled" && "text-muted line-through",
                          )}
                        >
                          {event.title}
                        </span>
                        {event.location && (
                          <span className="text-muted block text-xs">{event.location}</span>
                        )}
                        {event.status !== "pending" && (
                          <span className="mt-1 block">
                            <EventStatusBadge status={event.status} />
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                href={newEventPath(day.date)}
                aria-label={calendar.addEventOnDay(heading)}
                className="text-primary mt-auto pt-2 text-sm font-medium underline"
              >
                {calendar.addShort}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
