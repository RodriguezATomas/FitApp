import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { ExerciseForm, ROUTINE_ID_QUERY_PARAM } from "@/modules/routines";
import { readOptionalRecordId } from "@/modules/routines/server";
import { Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().routines.newExerciseTitle };

export default async function NewExercisePage({ searchParams }: PageProps<"/exercises/new">) {
  const { routines } = getMessages();
  const routineId = readOptionalRecordId((await searchParams)[ROUTINE_ID_QUERY_PARAM]);
  return (
    <>
      <PageHeader title={routines.newExerciseTitle} />
      <Card className="max-w-3xl">
        <ExerciseForm routineId={routineId} />
      </Card>
    </>
  );
}
