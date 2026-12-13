import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { ExerciseList, newExercisePath } from "@/modules/routines";
import { listExercises } from "@/modules/routines/server";
import { ButtonLink, EmptyState, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().routines.exercisesTitle };

export default async function ExercisesPage() {
  const { routines } = getMessages();
  const exercises = await listExercises();
  const newExerciseButton = (
    <ButtonLink href={newExercisePath()}>{routines.newExercise}</ButtonLink>
  );
  return (
    <>
      <PageHeader
        title={routines.exercisesTitle}
        description={routines.exercisesDescription}
        actions={exercises.length > 0 ? newExerciseButton : undefined}
      />
      {exercises.length === 0 ? (
        <EmptyState
          title={routines.exercisesEmptyTitle}
          description={routines.exercisesEmptyDescription}
          action={newExerciseButton}
        />
      ) : (
        <ExerciseList exercises={exercises} />
      )}
    </>
  );
}
