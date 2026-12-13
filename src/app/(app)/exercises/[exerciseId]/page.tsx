import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMessages } from "@/i18n";
import { progressPath } from "@/modules/progress";
import {
  deleteExerciseAction,
  DifficultyLabel,
  EXERCISES_PATH,
  exerciseEditPath,
  ExerciseVideo,
  MuscleGroupList,
} from "@/modules/routines";
import {
  countRoutinesUsingExercise,
  getExercise,
  getVideoPlaybackUrl,
  requireRecordId,
} from "@/modules/routines/server";
import { ButtonLink, Card, ConfirmActionForm, PageHeader } from "@/shared/ui";

export async function generateMetadata({
  params,
}: PageProps<"/exercises/[exerciseId]">): Promise<Metadata> {
  const exercise = await getExercise(requireRecordId((await params).exerciseId));
  return { title: exercise?.name ?? getMessages().common.notFoundTitle };
}

export default async function ExerciseDetailPage({ params }: PageProps<"/exercises/[exerciseId]">) {
  const { common, progress, routines } = getMessages();
  const exerciseId = requireRecordId((await params).exerciseId);
  const exercise = await getExercise(exerciseId);
  if (!exercise) notFound();
  const [routineCount, playbackUrl] = await Promise.all([
    countRoutinesUsingExercise(exerciseId),
    exercise.videoPath ? getVideoPlaybackUrl(exercise.videoPath) : null,
  ]);

  return (
    <>
      <Link href={EXERCISES_PATH} className="text-primary mb-4 inline-block font-medium underline">
        {routines.backToExercises}
      </Link>
      <PageHeader
        title={exercise.name}
        description={routines.exerciseUsedIn(routineCount)}
        actions={
          <>
            <ButtonLink href={progressPath({ exerciseId: exercise.id })} variant="secondary">
              {progress.viewProgress}
            </ButtonLink>
            <ButtonLink href={exerciseEditPath(exercise.id)} variant="secondary">
              {routines.editExercise}
            </ButtonLink>
            <ConfirmActionForm
              action={deleteExerciseAction}
              hiddenFields={{ exerciseId: exercise.id }}
              triggerLabel={routines.deleteExercise}
              title={routines.deleteExerciseTitle}
              description={routines.deleteExerciseDescription(routineCount)}
              confirmLabel={routines.deleteExercise}
              pendingLabel={routines.deletePending}
              cancelLabel={common.cancel}
            />
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <MuscleGroupList groups={exercise.muscleGroups} />
          <DifficultyLabel difficulty={exercise.difficulty} />
          {exercise.notes && <p className="whitespace-pre-line">{exercise.notes}</p>}
        </Card>
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold">{routines.videoTitle}</h2>
          <ExerciseVideo
            exerciseName={exercise.name}
            videoUrl={exercise.videoUrl}
            hasUploadedVideo={Boolean(exercise.videoPath)}
            playbackUrl={playbackUrl}
          />
        </Card>
      </div>
    </>
  );
}
