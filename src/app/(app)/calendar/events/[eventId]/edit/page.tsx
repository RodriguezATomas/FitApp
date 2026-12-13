import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMessages } from "@/i18n";
import { EventForm, eventDetailPath, eventEditPath, toEventFormValues } from "@/modules/calendar";
import { getCalendarEvent } from "@/modules/calendar/server";
import { requireUser } from "@/modules/auth/server";
import { getUserTimeZone } from "@/modules/profile/server";
import { listRoutines, requireRecordId } from "@/modules/routines/server";
import { Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().calendar.editEventTitle };

export default async function EditCalendarEventPage({
  params,
}: PageProps<"/calendar/events/[eventId]/edit">) {
  const { calendar } = getMessages();
  const eventId = requireRecordId((await params).eventId);
  await requireUser(eventEditPath(eventId));
  const [event, timeZone, routines] = await Promise.all([
    getCalendarEvent(eventId),
    getUserTimeZone(),
    listRoutines(),
  ]);
  if (!event) notFound();
  return (
    <>
      <PageHeader title={calendar.editEventTitle} />
      <Card className="max-w-3xl">
        <EventForm
          mode="edit"
          eventId={event.id}
          timeZone={timeZone}
          values={toEventFormValues(event, timeZone)}
          routines={routines.map(({ id, name }) => ({ id, name }))}
          cancelHref={eventDetailPath(event.id)}
        />
      </Card>
    </>
  );
}
