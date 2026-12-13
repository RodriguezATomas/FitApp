import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { newRoutinePath, RoutineList } from "@/modules/routines";
import { listRoutines } from "@/modules/routines/server";
import { ButtonLink, EmptyState, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().routines.routinesTitle };

export default async function RoutinesPage() {
  const { routines } = getMessages();
  const routineSummaries = await listRoutines();
  const newRoutineButton = <ButtonLink href={newRoutinePath()}>{routines.newRoutine}</ButtonLink>;
  return (
    <>
      <PageHeader
        title={routines.routinesTitle}
        description={routines.routinesDescription}
        actions={routineSummaries.length > 0 ? newRoutineButton : undefined}
      />
      {routineSummaries.length === 0 ? (
        <EmptyState
          title={routines.routinesEmptyTitle}
          description={routines.routinesEmptyDescription}
          action={newRoutineButton}
        />
      ) : (
        <RoutineList routines={routineSummaries} />
      )}
    </>
  );
}
