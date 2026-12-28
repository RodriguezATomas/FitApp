import Link from "next/link";
import { getMessages } from "@/i18n";
import { classNames } from "@/shared/lib/class-names";
import { ButtonLink, EmptyState } from "@/shared/ui";
import {
  formatDayHeading,
  formatDayNumber,
  formatLongDate,
  formatTimeRange,
  formatWeekdayName,
} from "../calendar-format";
import type { CalendarDay, CalendarEvent } from "../calendar.types";
import { MONTH_CELL_MAX_VISIBLE_EVENTS, PERIOD_TITLE_ID } from "../constants";
import { calendarPath, eventDetailPath, newEventPath } from "../routes";
import { EventLink } from "./event-link";
import { EventStatusBadge } from "./event-status-badge";

interface MonthViewProps {
  weeks: CalendarDay[][];
  eventsByDay: Map<string, CalendarEvent[]>;
  timeZone: string;
  focusedDate: string;
}

function MonthGrid({ weeks, eventsByDay, timeZone }: Omit<MonthViewProps, "focusedDate">) {
  const { calendar } = getMessages();
  return (
    <table
      aria-labelledby={PERIOD_TITLE_ID}
      className="border-border hidden w-full table-fixed border-collapse border @3xl:table"
    >
      <thead>
        <tr>
          {weeks[0].map((day) => (
            <th key={day.date} scope="col" className="border-border border p-2 text-sm font-medium">
              <abbr title={formatWeekdayName(day.date, "long")} className="no-underline">
                {formatWeekdayName(day.date, "short")}
              </abbr>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr key={week[0].date}>
            {week.map((day) => {
              const events = eventsByDay.get(day.date) ?? [];
              const hiddenCount = events.length - MONTH_CELL_MAX_VISIBLE_EVENTS;
              return (
                <td
                  key={day.date}
                  aria-current={day.isToday ? "date" : undefined}
                  className={classNames(
                    "border-border h-28 border p-1 align-top",
                    !day.isInFocusedMonth && "bg-background",
                  )}
                >
                  <p
                    className={classNames(
                      "mb-1 flex size-7 items-center justify-center rounded-full text-sm",
                      day.isToday && "bg-primary text-primary-foreground font-semibold",
                      !day.isInFocusedMonth && !day.isToday && "text-muted",
                    )}
                  >
                    <time dateTime={day.date}>
                      <span aria-hidden="true">{formatDayNumber(day.date)}</span>
                      <span className="sr-only">{formatDayHeading(day.date)}</span>
                    </time>
                  </p>
                  {events.length > 0 && (
                    <ul className="space-y-0.5">
                      {events.slice(0, MONTH_CELL_MAX_VISIBLE_EVENTS).map((event) => (
                        <li key={event.id}>
                          <EventLink event={event} timeZone={timeZone} />
                        </li>
                      ))}
                    </ul>
                  )}
                  {hiddenCount > 0 && (
                    <Link
                      href={calendarPath({ view: "week", date: day.date })}
                      aria-label={calendar.moreEventsLabel(hiddenCount, formatLongDate(day.date))}
                      className="text-primary mt-0.5 block px-1 text-xs font-medium underline"
                    >
                      {calendar.moreEvents(hiddenCount)}
                    </Link>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// En pantallas angostas la grilla no entra: se muestra la agenda del mes con los días que tienen eventos.
function MonthAgenda({ weeks, eventsByDay, timeZone, focusedDate }: MonthViewProps) {
  const { calendar } = getMessages();
  const daysWithEvents = weeks
    .flat()
    .filter((day) => day.isInFocusedMonth && (eventsByDay.get(day.date)?.length ?? 0) > 0);
  if (daysWithEvents.length === 0) {
    return (
      <div className="@3xl:hidden">
        <EmptyState
          title={calendar.noEventsMonthTitle}
          description={calendar.noEventsMonthDescription}
          action={<ButtonLink href={newEventPath(focusedDate)}>{calendar.newEvent}</ButtonLink>}
        />
      </div>
    );
  }
  return (
    <ol aria-labelledby={PERIOD_TITLE_ID} className="space-y-4 @3xl:hidden">
      {daysWithEvents.map((day) => (
        <li key={day.date} aria-current={day.isToday ? "date" : undefined}>
          <h3 className="mb-2 font-semibold">
            <time dateTime={day.date}>{formatDayHeading(day.date)}</time>
            {day.isToday && <span className="text-primary"> {calendar.todaySuffix}</span>}
          </h3>
          <ul className="space-y-2">
            {(eventsByDay.get(day.date) ?? []).map((event) => (
              <li key={event.id}>
                <Link
                  href={eventDetailPath(event.id)}
                  className="border-border bg-surface hover:bg-surface-raised flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
                >
                  <span>
                    <span className="block text-sm font-semibold">
                      {formatTimeRange(event.startsAt, event.endsAt, timeZone)}
                    </span>
                    <span
                      className={classNames(
                        event.status === "cancelled" && "text-muted line-through",
                      )}
                    >
                      {event.title}
                    </span>
                  </span>
                  <EventStatusBadge status={event.status} />
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

export function MonthView(props: MonthViewProps) {
  return (
    <div className="@container">
      <MonthGrid {...props} />
      <MonthAgenda {...props} />
    </div>
  );
}
