import { getMessages } from "@/i18n";
import { Card, EmptyState } from "@/shared/ui";
import { PROGRESS_MAX_LOGS } from "../constants";
import { formatLongDate, formatMetricValue } from "../progress-format";
import type { ProgressSeries, ProgressSummary } from "../progress.types";
import { ProgressChart } from "./progress-chart";
import { ProgressDataTable } from "./progress-data-table";

const NOTE_CLASSES = "text-muted text-sm";

interface ProgressChartCardProps {
  series: ProgressSeries;
  summary: ProgressSummary;
  exerciseName: string;
  hasLogs: boolean;
  isFullHistory: boolean;
  hasMixedUnits: boolean;
  isTruncated: boolean;
}

export function ProgressChartCard({
  series,
  summary,
  exerciseName,
  hasLogs,
  isFullHistory,
  hasMixedUnits,
  isTruncated,
}: ProgressChartCardProps) {
  const { progress } = getMessages();
  const metricLabel = progress.metricLabels[series.metric];
  const title = `${metricLabel} · ${exerciseName}`;
  const formatValue = (value: number) => formatMetricValue(value, series.metric, series.unit);
  const firstPoint = series.points[0];
  const { latest, best } = summary;

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className={NOTE_CLASSES}>{progress.metricDescriptions[series.metric]}</p>
      </div>
      {hasMixedUnits && series.unit && (
        <p className={NOTE_CLASSES}>{progress.mixedUnitsNote(series.unit)}</p>
      )}
      {isTruncated && <p className={NOTE_CLASSES}>{progress.truncatedNote(PROGRESS_MAX_LOGS)}</p>}
      {!firstPoint || !latest || !best ? (
        <EmptyState
          title={progress.chartEmptyTitle}
          description={
            hasLogs
              ? progress.chartNoWeightDescription
              : isFullHistory
                ? progress.chartNoLogsDescription
                : progress.chartEmptyDescription
          }
        />
      ) : (
        <>
          <ProgressChart
            points={series.points}
            metric={series.metric}
            unit={series.unit}
            label={progress.chartSummary({
              metric: metricLabel,
              exercise: exerciseName,
              count: series.points.length,
              first: formatLongDate(firstPoint.date),
              last: formatLongDate(latest.date),
              latest: formatValue(latest.value),
              best: formatValue(best.value),
            })}
          />
          {series.points.length === 1 && (
            <p className={NOTE_CLASSES}>{progress.chartSinglePoint}</p>
          )}
          <ProgressDataTable
            points={series.points}
            metric={series.metric}
            unit={series.unit}
            caption={title}
          />
        </>
      )}
    </Card>
  );
}
