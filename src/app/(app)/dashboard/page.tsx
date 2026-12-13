import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { ACCOUNT_SECURITY_PATH } from "@/modules/auth";
import { hasVerifiedMfaFactor } from "@/modules/auth/server";
import { UPCOMING_EVENTS_LIMIT, UpcomingEvents } from "@/modules/calendar";
import { getUpcomingEventsOverview } from "@/modules/calendar/server";
import { Alert, ButtonLink, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().appShell.dashboard };

export default async function DashboardPage() {
  const { appShell } = getMessages();
  const [isMfaEnabled, upcoming] = await Promise.all([
    hasVerifiedMfaFactor(),
    getUpcomingEventsOverview(UPCOMING_EVENTS_LIMIT),
  ]);
  return (
    <>
      <PageHeader title={appShell.dashboardTitle} description={appShell.dashboardDescription} />
      {!isMfaEnabled && (
        <Alert variant="warning" title={appShell.securityReminderTitle}>
          <p>{appShell.securityReminderDescription}</p>
          <ButtonLink href={ACCOUNT_SECURITY_PATH} variant="secondary" className="mt-3">
            {appShell.securityReminderAction}
          </ButtonLink>
        </Alert>
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <UpcomingEvents
          events={upcoming.events}
          timeZone={upcoming.timeZone}
          today={upcoming.today}
        />
      </div>
    </>
  );
}
