import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMessages } from "@/i18n";
import { RoutineForm } from "@/modules/routines";
import { getRoutine, requireRecordId } from "@/modules/routines/server";
import { Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().routines.editRoutineTitle };

export default async function EditRoutinePage({ params }: PageProps<"/routines/[routineId]/edit">) {
  const routine = await getRoutine(requireRecordId((await params).routineId));
  if (!routine) notFound();
  return (
    <>
      <PageHeader title={getMessages().routines.editRoutineTitle} description={routine.name} />
      <Card className="max-w-3xl">
        <RoutineForm routine={routine} />
      </Card>
    </>
  );
}
