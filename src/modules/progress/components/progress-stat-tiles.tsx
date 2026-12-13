import { getMessages } from "@/i18n";
import { formatLongDate, formatMetricValue } from "../progress-format";
import type { ProgressMetric, ProgressPoint, ProgressSummary, WeightUnit } from "../progress.types";

interface ProgressStatTilesProps {
  summary: ProgressSummary;
  metric: ProgressMetric;
  unit: WeightUnit | null;
}

function StatTile({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="border-border bg-surface rounded-xl border p-4">
      <dt className="text-muted text-sm">{label}</dt>
      <dd className="text-foreground mt-1 text-2xl font-semibold">{value}</dd>
      {detail && <dd className="text-muted mt-1 text-sm">{detail}</dd>}
    </div>
  );
}

export function ProgressStatTiles({ summary, metric, unit }: ProgressStatTilesProps) {
  const { progress } = getMessages();
  const pointValue = (point: ProgressPoint | null) =>
    point ? formatMetricValue(point.value, metric, unit) : progress.statNoData;
  const pointDate = (point: ProgressPoint | null) =>
    point ? progress.statOnDate(formatLongDate(point.date)) : undefined;

  return (
    <section aria-labelledby="progress-stats-title">
      <h2 id="progress-stats-title" className="sr-only">
        {progress.statsLabel}
      </h2>
      <dl className="grid gap-3 sm:grid-cols-3">
        <StatTile label={progress.statSessions} value={String(summary.sessionCount)} />
        <StatTile
          label={`${progress.statLatest} · ${progress.metricLabels[metric]}`}
          value={pointValue(summary.latest)}
          detail={pointDate(summary.latest)}
        />
        <StatTile
          label={`${progress.statBest} · ${progress.metricLabels[metric]}`}
          value={pointValue(summary.best)}
          detail={pointDate(summary.best)}
        />
      </dl>
    </section>
  );
}
