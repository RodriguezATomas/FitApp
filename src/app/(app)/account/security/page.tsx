import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import {
  ACCOUNT_SECURITY_PATH,
  ChangePasswordForm,
  MfaSettings,
  SessionControls,
} from "@/modules/auth";
import { requireUser } from "@/modules/auth/server";
import { Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().accountSecurity.title };

export default async function AccountSecurityPage() {
  const { accountSecurity } = getMessages();
  const user = await requireUser(ACCOUNT_SECURITY_PATH);
  return (
    <>
      <PageHeader title={accountSecurity.title} description={accountSecurity.description} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-lg font-semibold">{accountSecurity.mfaTitle}</h2>
          <p className="text-muted mb-4 text-sm">{accountSecurity.mfaDescription}</p>
          <MfaSettings />
        </Card>
        <Card>
          <h2 className="mb-4 text-lg font-semibold">{accountSecurity.changePasswordTitle}</h2>
          <ChangePasswordForm email={user.email} />
        </Card>
        <Card>
          <h2 className="mb-4 text-lg font-semibold">{accountSecurity.sessionsTitle}</h2>
          <SessionControls />
        </Card>
      </div>
    </>
  );
}
