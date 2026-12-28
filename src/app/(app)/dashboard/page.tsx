import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { AssistantPromo, QuickActions } from "@/modules/app-shell";
import { ACCOUNT_SECURITY_PATH } from "@/modules/auth";
import { hasVerifiedMfaFactor } from "@/modules/auth/server";
import { UPCOMING_EVENTS_LIMIT, UpcomingEvents } from "@/modules/calendar";
import { getUpcomingEventsOverview } from "@/modules/calendar/server";
import { EXERCISES_PATH, ROUTINES_PATH } from "@/modules/routines";
import { listExercises, listRoutines } from "@/modules/routines/server";
import { Alert, ButtonLink, PageHeader, StatCard } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().appShell.dashboard };

export default async function DashboardPage() {
  const { appShell } = getMessages();
  const [isMfaEnabled, upcoming, routines, exercises] = await Promise.all([
    hasVerifiedMfaFactor(),
    getUpcomingEventsOverview(UPCOMING_EVENTS_LIMIT),
    listRoutines(),
    listExercises(),
  ]);
  return (
    <>
      <PageHeader title={appShell.dashboardTitle} description={appShell.dashboardDescription} />
      {!isMfaEnabled && (
        <Alert variant="warning" title={appShell.securityReminderTitle} className="mb-6">
          <p>{appShell.securityReminderDescription}</p>
          <ButtonLink href={ACCOUNT_SECURITY_PATH} variant="secondary" className="mt-3">
            {appShell.securityReminderAction}
          </ButtonLink>
        </Alert>
      )}
      <section
        aria-label={appShell.statsLabel}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
      >
        <StatCard
          icon="routines"
          label={appShell.statRoutines}
          value={String(routines.length)}
          href={ROUTINES_PATH}
        />
        <StatCard
          icon="dumbbell"
          label={appShell.statExercises}
          value={String(exercises.length)}
          href={EXERCISES_PATH}
        />
        <StatCard
          icon="shield"
          label={appShell.statMfa}
          value={isMfaEnabled ? appShell.mfaEnabled : appShell.mfaDisabled}
          href={ACCOUNT_SECURITY_PATH}
          className="col-span-2 sm:col-span-1"
        />
      </section>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <QuickActions />
        <UpcomingEvents
          events={upcoming.events}
          timeZone={upcoming.timeZone}
          today={upcoming.today}
        />
      </div>
      <div className="mt-6">
        <AssistantPromo />
      </div>
    </>
  );
}
