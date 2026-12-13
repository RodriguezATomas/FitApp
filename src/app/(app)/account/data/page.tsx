import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import {
  ACCOUNT_DATA_PATH,
  AccountDeletionForm,
  ReauthenticateButton,
  RECENT_AUTHENTICATION_MAX_AGE_MINUTES,
  StoredDataSummary,
} from "@/modules/account-deletion";
import {
  isAccountDeletionAvailable,
  requiresReauthentication,
} from "@/modules/account-deletion/server";
import { requireUser } from "@/modules/auth/server";
import { Alert, Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().accountDeletion.title };

async function AccountDeletionPanel({ email }: { email: string }) {
  const { accountDeletion } = getMessages();
  if (!isAccountDeletionAvailable())
    return <Alert variant="warning">{accountDeletion.notAvailable}</Alert>;
  if (await requiresReauthentication()) {
    return (
      <div className="space-y-4">
        <p className="text-sm">
          {accountDeletion.reauthenticationNotice(RECENT_AUTHENTICATION_MAX_AGE_MINUTES)}
        </p>
        <ReauthenticateButton />
      </div>
    );
  }
  return <AccountDeletionForm email={email} />;
}

export default async function AccountDataPage() {
  const { accountDeletion } = getMessages();
  const user = await requireUser(ACCOUNT_DATA_PATH);
  return (
    <>
      <PageHeader title={accountDeletion.title} description={accountDeletion.description} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-lg font-semibold">{accountDeletion.storedDataTitle}</h2>
          <StoredDataSummary />
        </Card>
        <Card className="border-danger/40">
          <h2 className="mb-2 text-lg font-semibold">{accountDeletion.deleteTitle}</h2>
          <p className="text-muted mb-4 text-sm">{accountDeletion.deleteDescription}</p>
          <AccountDeletionPanel email={user.email} />
        </Card>
      </div>
    </>
  );
}
