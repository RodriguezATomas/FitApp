import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMessages } from "@/i18n";
import { requireUser } from "@/modules/auth/server";
import {
  PAPER_ROUTINES_PATH,
  paperRoutineDetailPath,
  PaperRoutineView,
} from "@/modules/paper-routines";
import { getPaperRoutine } from "@/modules/paper-routines/server";
import { requireRecordId } from "@/modules/routines/server";
import { ButtonLink, PageHeader } from "@/shared/ui";

export async function generateMetadata({
  params,
}: PageProps<"/paper-routines/[paperRoutineId]">): Promise<Metadata> {
  const paperRoutine = await getPaperRoutine(requireRecordId((await params).paperRoutineId));
  return { title: paperRoutine?.title ?? getMessages().common.notFoundTitle };
}

export default async function PaperRoutineDetailPage({
  params,
}: PageProps<"/paper-routines/[paperRoutineId]">) {
  const { paperRoutines } = getMessages();
  const paperRoutineId = requireRecordId((await params).paperRoutineId);
  await requireUser(paperRoutineDetailPath(paperRoutineId));
  const paperRoutine = await getPaperRoutine(paperRoutineId);
  if (!paperRoutine) notFound();
  return (
    <>
      <PageHeader
        title={paperRoutine.title}
        actions={
          <ButtonLink href={PAPER_ROUTINES_PATH} variant="secondary">
            {paperRoutines.backToList}
          </ButtonLink>
        }
      />
      <PaperRoutineView paperRoutine={paperRoutine} />
    </>
  );
}
