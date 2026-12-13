import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMessages } from "@/i18n";
import { calendarPath, EventActions, EventDetails, eventDetailPath } from "@/modules/calendar";
import { getCalendarEvent } from "@/modules/calendar/server";
import { requireUser } from "@/modules/auth/server";
import { getUserTimeZone } from "@/modules/profile/server";
import { requireRecordId } from "@/modules/routines/server";
import { getZonedDateTime } from "@/shared/lib/time-zones";
import { ButtonLink, Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().calendar.eventDetailTitle };

export default async function CalendarEventPage({
  params,
}: PageProps<"/calendar/events/[eventId]">) {
  const { calendar } = getMessages();
  const eventId = requireRecordId((await params).eventId);
  await requireUser(eventDetailPath(eventId));
  const [event, timeZone] = await Promise.all([getCalendarEvent(eventId), getUserTimeZone()]);
  if (!event) notFound();
  const { date } = getZonedDateTime(Date.parse(event.startsAt), timeZone);
  return (
    <>
      <PageHeader
        title={event.title}
        actions={
          <ButtonLink href={calendarPath({ date })} variant="secondary">
            {calendar.backToCalendar}
          </ButtonLink>
        }
      />
      <Card className="max-w-3xl space-y-6">
        <EventDetails event={event} timeZone={timeZone} />
        <EventActions event={event} />
      </Card>
    </>
  );
}
