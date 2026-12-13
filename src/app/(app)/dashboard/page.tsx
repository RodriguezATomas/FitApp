import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { ACCOUNT_SECURITY_PATH } from "@/modules/auth";
import { hasVerifiedMfaFactor } from "@/modules/auth/server";
import { Alert, ButtonLink, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().appShell.dashboard };

export default async function DashboardPage() {
  const { appShell } = getMessages();
  const isMfaEnabled = await hasVerifiedMfaFactor();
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
    </>
  );
}
