import type { Metadata } from "next";
import Link from "next/link";
import { getMessages } from "@/i18n";
import {
  BrowserNotificationControl,
  CalendarToolbar,
  CALENDAR_MAX_EVENTS_PER_RANGE,
  CALENDAR_PATH,
  chunkWeeks,
  formatMonthTitle,
  formatWeekTitle,
  MonthView,
  newEventPath,
  WeekView,
} from "@/modules/calendar";
import { getCalendarOverview } from "@/modules/calendar/server";
import { requireUser } from "@/modules/auth/server";
import { ACCOUNT_PROFILE_PATH } from "@/modules/profile";
import { Alert, ButtonLink, Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().calendar.title };

export default async function CalendarPage({ searchParams }: PageProps<"/calendar">) {
  const { calendar } = getMessages();
  await requireUser(CALENDAR_PATH);
  const {
    timeZone,
    today,
    filters,
    range,
    days,
    eventsByDay,
    isTruncated,
    showNotificationSettings,
  } = await getCalendarOverview(await searchParams);

  return (
    <>
      <PageHeader
        title={calendar.title}
        description={calendar.description}
        actions={<ButtonLink href={newEventPath(filters.date)}>{calendar.newEvent}</ButtonLink>}
      />
      <p className="text-muted mb-4 text-sm">
        {calendar.timeZoneNote(timeZone.replaceAll("_", " "))}{" "}
        <Link href={ACCOUNT_PROFILE_PATH} className="text-primary underline">
          {calendar.changeTimeZone}
        </Link>
      </p>
      {showNotificationSettings && (
        <Card className="mb-6">
          <h2 className="mb-2 font-semibold">{calendar.notificationsTitle}</h2>
          <BrowserNotificationControl />
        </Card>
      )}
      {isTruncated && (
        <Alert variant="warning" className="mb-4">
          {calendar.truncatedNote(CALENDAR_MAX_EVENTS_PER_RANGE)}
        </Alert>
      )}
      <section>
        <CalendarToolbar
          filters={filters}
          today={today}
          title={filters.view === "month" ? formatMonthTitle(filters.date) : formatWeekTitle(range)}
        />
        {filters.view === "month" ? (
          <MonthView
            weeks={chunkWeeks(days)}
            eventsByDay={eventsByDay}
            timeZone={timeZone}
            focusedDate={filters.date}
          />
        ) : (
          <WeekView days={days} eventsByDay={eventsByDay} timeZone={timeZone} />
        )}
      </section>
    </>
  );
}
