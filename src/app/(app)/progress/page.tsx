import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { getUserTimeZone } from "@/modules/profile/server";
import {
  ExerciseLogForm,
  ExerciseLogHistory,
  parseProgressFilters,
  pickDisplayUnit,
  ProgressChartCard,
  ProgressFilterForm,
  ProgressStatTiles,
} from "@/modules/progress";
import { getProgressOverview } from "@/modules/progress/server";
import { newExercisePath } from "@/modules/routines";
import { getTodayInTimeZone } from "@/shared/lib/dates";
import { Alert, ButtonLink, Card, EmptyState, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: getMessages().progress.progressTitle };

export default async function ProgressPage({ searchParams }: PageProps<"/progress">) {
  const { progress } = getMessages();
  const filters = parseProgressFilters(await searchParams);
  const today = getTodayInTimeZone(await getUserTimeZone());
  const overview = await getProgressOverview(filters, today);

  return (
    <>
      <PageHeader title={progress.progressTitle} description={progress.progressDescription} />
      <Alert title={progress.disclaimerTitle} className="mb-6">
        {progress.disclaimer}
      </Alert>
      {!overview.selectedExercise ? (
        <EmptyState
          title={progress.noExercisesTitle}
          description={progress.noExercisesDescription}
          action={<ButtonLink href={newExercisePath()}>{progress.createExercise}</ButtonLink>}
        />
      ) : (
        <div className="space-y-6">
          <ProgressFilterForm
            exercises={overview.exercises}
            selectedExerciseId={overview.selectedExercise.id}
            filters={filters}
          />
          <ProgressStatTiles
            summary={overview.summary}
            metric={overview.series.metric}
            unit={overview.series.unit}
          />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              <ProgressChartCard
                series={overview.series}
                summary={overview.summary}
                exerciseName={overview.selectedExercise.name}
                hasLogs={overview.logs.length > 0}
                isFullHistory={filters.range === "all"}
                hasMixedUnits={overview.hasMixedUnits}
                isTruncated={overview.isTruncated}
              />
            </div>
            <Card className="h-fit space-y-4">
              <h2 className="text-xl font-semibold">{progress.newLogTitle}</h2>
              <ExerciseLogForm
                mode="create"
                exercises={overview.exercises}
                defaultExerciseId={overview.selectedExercise.id}
                defaultUnit={pickDisplayUnit(overview.logs)}
                today={today}
              />
            </Card>
          </div>
          <section aria-labelledby="progress-history-title" className="space-y-4">
            <h2 id="progress-history-title" className="text-xl font-semibold">
              {progress.historyTitle}
            </h2>
            {overview.logs.length === 0 ? (
              <EmptyState
                title={progress.historyEmptyTitle}
                description={
                  filters.range === "all"
                    ? progress.historyEmptyDescription
                    : progress.historyRangeEmptyDescription
                }
              />
            ) : (
              <ExerciseLogHistory
                logs={overview.logs}
                filters={filters}
                exerciseId={overview.selectedExercise.id}
              />
            )}
          </section>
        </div>
      )}
    </>
  );
}
