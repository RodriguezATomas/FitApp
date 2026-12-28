import Link from "next/link";
import { getMessages } from "@/i18n";
import { classNames } from "@/shared/lib/class-names";
import { ButtonLink } from "@/shared/ui";
import { getAdjacentDates } from "../calendar-grid";
import type { CalendarFilters } from "../calendar.types";
import { CALENDAR_VIEWS, PERIOD_TITLE_ID } from "../constants";
import { calendarPath } from "../routes";

export function CalendarToolbar({
  filters,
  title,
  today,
}: {
  filters: CalendarFilters;
  title: string;
  today: string;
}) {
  const { calendar } = getMessages();
  const { previous, next } = getAdjacentDates(filters.view, filters.date);
  return (
    <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <h2 id={PERIOD_TITLE_ID} className="text-xl font-semibold">
        {title}
      </h2>
      <div className="flex flex-wrap items-center gap-3">
        <nav aria-label={calendar.periodNavigationLabel} className="flex gap-2">
          {previous && (
            <ButtonLink
              href={calendarPath({ view: filters.view, date: previous })}
              variant="secondary"
              aria-label={calendar.previousPeriod[filters.view]}
            >
              <span aria-hidden="true">‹</span> {calendar.previousShort}
            </ButtonLink>
          )}
          <ButtonLink href={calendarPath({ view: filters.view, date: today })} variant="secondary">
            {calendar.today}
          </ButtonLink>
          {next && (
            <ButtonLink
              href={calendarPath({ view: filters.view, date: next })}
              variant="secondary"
              aria-label={calendar.nextPeriod[filters.view]}
            >
              {calendar.nextShort} <span aria-hidden="true">›</span>
            </ButtonLink>
          )}
        </nav>
        <nav aria-label={calendar.viewSwitchLabel}>
          <ul className="border-border flex rounded-lg border p-1">
            {CALENDAR_VIEWS.map((view) => {
              const isCurrent = view === filters.view;
              return (
                <li key={view}>
                  <Link
                    href={calendarPath({ view, date: filters.date })}
                    aria-current={isCurrent ? "page" : undefined}
                    className={classNames(
                      "flex min-h-9 items-center rounded-md px-3 text-sm font-medium",
                      isCurrent ? "bg-primary text-primary-foreground" : "hover:bg-surface-raised",
                    )}
                  >
                    {calendar.viewLabels[view]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
