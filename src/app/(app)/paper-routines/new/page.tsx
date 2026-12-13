import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { requireUser } from "@/modules/auth/server";
import { newPaperRoutinePath, PaperRoutineUploadForm } from "@/modules/paper-routines";
import { getNewPaperRoutineDefaults } from "@/modules/paper-routines/server";
import { Alert, Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().paperRoutines.uploadTitle };

export default async function NewPaperRoutinePage() {
  const { paperRoutines } = getMessages();
  await requireUser(newPaperRoutinePath());
  const { today, isUploadConfigured } = await getNewPaperRoutineDefaults();
  return (
    <>
      <PageHeader title={paperRoutines.uploadTitle} />
      <Card className="max-w-4xl">
        {isUploadConfigured ? (
          <PaperRoutineUploadForm today={today} />
        ) : (
          <Alert variant="warning">{paperRoutines.uploadNotConfigured}</Alert>
        )}
      </Card>
    </>
  );
}
