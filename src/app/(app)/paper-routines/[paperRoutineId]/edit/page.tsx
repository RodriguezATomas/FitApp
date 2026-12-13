import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMessages } from "@/i18n";
import { requireUser } from "@/modules/auth/server";
import { PaperRoutineDetailsForm, paperRoutineEditPath } from "@/modules/paper-routines";
import { getPaperRoutine } from "@/modules/paper-routines/server";
import { requireRecordId } from "@/modules/routines/server";
import { Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().paperRoutines.editTitle };

export default async function EditPaperRoutinePage({
  params,
}: PageProps<"/paper-routines/[paperRoutineId]/edit">) {
  const { paperRoutines } = getMessages();
  const paperRoutineId = requireRecordId((await params).paperRoutineId);
  await requireUser(paperRoutineEditPath(paperRoutineId));
  const paperRoutine = await getPaperRoutine(paperRoutineId);
  if (!paperRoutine) notFound();
  return (
    <>
      <PageHeader title={paperRoutines.editTitle} description={paperRoutine.title} />
      <Card className="max-w-2xl">
        <PaperRoutineDetailsForm paperRoutine={paperRoutine} />
      </Card>
    </>
  );
}
