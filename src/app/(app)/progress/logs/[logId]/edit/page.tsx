import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMessages } from "@/i18n";
import { getUserTimeZone } from "@/modules/profile/server";
import { ExerciseLogForm, formatLongDate, progressPath } from "@/modules/progress";
import { getExerciseLog } from "@/modules/progress/server";
import { getExercise, requireRecordId } from "@/modules/routines/server";
import { getTodayInTimeZone } from "@/shared/lib/dates";
import { Card, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().progress.editLogTitle };

export default async function EditExerciseLogPage({
  params,
}: PageProps<"/progress/logs/[logId]/edit">) {
  const { progress } = getMessages();
  const logId = requireRecordId((await params).logId);
  const [log, timeZone] = await Promise.all([getExerciseLog(logId), getUserTimeZone()]);
  if (!log) notFound();
  const exercise = await getExercise(log.exerciseId);
  const backHref = progressPath({ exerciseId: log.exerciseId });
  const performedOn = formatLongDate(log.performedOn);

  return (
    <>
      <Link href={backHref} className="text-primary mb-4 inline-block font-medium underline">
        {progress.backToProgress}
      </Link>
      <PageHeader
        title={progress.editLogTitle}
        description={exercise ? `${exercise.name} · ${performedOn}` : performedOn}
      />
      <Card className="max-w-2xl">
        <ExerciseLogForm
          mode="edit"
          log={log}
          today={getTodayInTimeZone(timeZone)}
          cancelHref={backHref}
        />
      </Card>
    </>
  );
}
