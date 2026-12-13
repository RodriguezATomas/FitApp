import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import {
  calendarPath,
  emptyEventFormValues,
  EventForm,
  newEventPath,
  readCalendarDate,
} from "@/modules/calendar";
import { requireUser } from "@/modules/auth/server";
import { getUserTimeZone } from "@/modules/profile/server";
import { listRoutines } from "@/modules/routines/server";
import { getTodayInTimeZone } from "@/shared/lib/dates";
import { Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().calendar.newEventTitle };

export default async function NewCalendarEventPage({
  searchParams,
}: PageProps<"/calendar/events/new">) {
  const { calendar } = getMessages();
  await requireUser(newEventPath());
  const timeZone = await getUserTimeZone();
  const date = readCalendarDate((await searchParams).date, getTodayInTimeZone(timeZone));
  const routines = await listRoutines();
  return (
    <>
      <PageHeader title={calendar.newEventTitle} />
      <Card className="max-w-3xl">
        <EventForm
          mode="create"
          timeZone={timeZone}
          values={emptyEventFormValues(date)}
          routines={routines.map(({ id, name }) => ({ id, name }))}
          cancelHref={calendarPath({ date })}
        />
      </Card>
    </>
  );
}
