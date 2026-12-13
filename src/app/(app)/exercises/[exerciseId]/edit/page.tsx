import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMessages } from "@/i18n";
import { ExerciseForm, ExerciseVideoUpload, removeExerciseVideoAction } from "@/modules/routines";
import { getExercise, isVideoUploadConfigured, requireRecordId } from "@/modules/routines/server";
import { Alert, Card, ConfirmActionForm, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().routines.editExerciseTitle };

export default async function EditExercisePage({
  params,
}: PageProps<"/exercises/[exerciseId]/edit">) {
  const { common, routines } = getMessages();
  const exercise = await getExercise(requireRecordId((await params).exerciseId));
  if (!exercise) notFound();

  return (
    <>
      <PageHeader title={routines.editExerciseTitle} description={exercise.name} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <ExerciseForm exercise={exercise} />
        </Card>
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold">{routines.videoUploadTitle}</h2>
          {exercise.videoPath && (
            <ConfirmActionForm
              action={removeExerciseVideoAction}
              hiddenFields={{ exerciseId: exercise.id }}
              triggerLabel={routines.removeVideo}
              triggerVariant="secondary"
              title={routines.removeVideoTitle}
              description={routines.removeVideoDescription}
              confirmLabel={routines.removeVideo}
              pendingLabel={routines.removePending}
              cancelLabel={common.cancel}
            />
          )}
          {isVideoUploadConfigured() ? (
            <ExerciseVideoUpload
              exerciseId={exercise.id}
              hasVideoLink={Boolean(exercise.videoUrl)}
            />
          ) : (
            <Alert variant="info">{routines.videoUploadNotConfigured}</Alert>
          )}
        </Card>
      </div>
    </>
  );
}
