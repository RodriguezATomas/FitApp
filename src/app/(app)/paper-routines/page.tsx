import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { requireUser } from "@/modules/auth/server";
import {
  newPaperRoutinePath,
  PAGE_PARAM,
  PAPER_ROUTINES_PATH,
  PaperRoutineGrid,
  readPageParam,
} from "@/modules/paper-routines";
import { listPaperRoutines } from "@/modules/paper-routines/server";
import { ButtonLink, EmptyState, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().paperRoutines.title };

export default async function PaperRoutinesPage({ searchParams }: PageProps<"/paper-routines">) {
  const { paperRoutines } = getMessages();
  await requireUser(PAPER_ROUTINES_PATH);
  const result = await listPaperRoutines(readPageParam((await searchParams)[PAGE_PARAM]));
  return (
    <>
      <PageHeader
        title={paperRoutines.title}
        description={paperRoutines.description}
        actions={<ButtonLink href={newPaperRoutinePath()}>{paperRoutines.upload}</ButtonLink>}
      />
      <p className="text-muted mb-6 text-sm">{paperRoutines.privacyNote}</p>
      {result.items.length === 0 ? (
        <EmptyState title={paperRoutines.emptyTitle} description={paperRoutines.emptyDescription} />
      ) : (
        <PaperRoutineGrid {...result} />
      )}
    </>
  );
}
