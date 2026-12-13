import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMessages } from "@/i18n";
import {
  AddRoutineItemForm,
  deleteRoutineAction,
  PRESELECTED_EXERCISE_QUERY_PARAM,
  routineEditPath,
  RoutineItemList,
  ROUTINES_PATH,
} from "@/modules/routines";
import {
  getRoutine,
  listExerciseOptions,
  readOptionalRecordId,
  requireRecordId,
} from "@/modules/routines/server";
import { ButtonLink, Card, ConfirmActionForm, EmptyState, PageHeader } from "@/shared/ui";

export async function generateMetadata({
  params,
}: PageProps<"/routines/[routineId]">): Promise<Metadata> {
  const routine = await getRoutine(requireRecordId((await params).routineId));
  return { title: routine?.name ?? getMessages().common.notFoundTitle };
}

export default async function RoutineDetailPage({
  params,
  searchParams,
}: PageProps<"/routines/[routineId]">) {
  const { common, routines } = getMessages();
  const routineId = requireRecordId((await params).routineId);
  const [routine, exerciseOptions] = await Promise.all([
    getRoutine(routineId),
    listExerciseOptions(),
  ]);
  if (!routine) notFound();
  const preselectedExerciseId = readOptionalRecordId(
    (await searchParams)[PRESELECTED_EXERCISE_QUERY_PARAM],
  );

  return (
    <>
      <Link href={ROUTINES_PATH} className="text-primary mb-4 inline-block font-medium underline">
        {routines.backToRoutines}
      </Link>
      <PageHeader
        title={routine.name}
        description={routine.description ?? undefined}
        actions={
          <>
            <ButtonLink href={routineEditPath(routine.id)} variant="secondary">
              {routines.editRoutine}
            </ButtonLink>
            <ConfirmActionForm
              action={deleteRoutineAction}
              hiddenFields={{ routineId: routine.id }}
              triggerLabel={routines.deleteRoutine}
              title={routines.deleteRoutineTitle}
              description={routines.deleteRoutineDescription}
              confirmLabel={routines.deleteRoutine}
              pendingLabel={routines.deletePending}
              cancelLabel={common.cancel}
            />
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="routine-items-title" className="space-y-4">
          <h2 id="routine-items-title" className="text-xl font-semibold">
            {routines.routineItemsTitle}
          </h2>
          {routine.items.length === 0 ? (
            <EmptyState
              title={routines.routineItemsEmptyTitle}
              description={routines.routineItemsEmptyDescription}
            />
          ) : (
            <RoutineItemList routineId={routine.id} items={routine.items} />
          )}
        </section>
        <Card className="h-fit space-y-4">
          <h2 className="text-xl font-semibold">{routines.addItemTitle}</h2>
          <AddRoutineItemForm
            routineId={routine.id}
            exercises={exerciseOptions}
            preselectedExerciseId={preselectedExerciseId}
          />
        </Card>
      </div>
    </>
  );
}
