import { DEFAULT_WEIGHT_UNIT } from "./constants";
import type {
  ExerciseLog,
  ProgressMetric,
  ProgressPoint,
  ProgressSeries,
  ProgressSummary,
  WeightUnit,
} from "./progress.types";
import { convertWeight } from "./weight-units";

// La unidad del gráfico es la del registro con peso más reciente; el resto se convierte.
export function pickDisplayUnit(logs: readonly ExerciseLog[]): WeightUnit {
  let latest: ExerciseLog | undefined;
  for (const log of logs) {
    if (log.weight !== null && (!latest || log.performedOn >= latest.performedOn)) latest = log;
  }
  return latest?.weightUnit ?? DEFAULT_WEIGHT_UNIT;
}

export function hasMixedWeightUnits(logs: readonly ExerciseLog[]): boolean {
  const units = new Set(logs.filter((log) => log.weight !== null).map((log) => log.weightUnit));
  return units.size > 1;
}

function metricValue(log: ExerciseLog, metric: ProgressMetric, unit: WeightUnit): number | null {
  const totalRepetitions = log.sets * log.repetitions;
  if (metric === "repetitions") return totalRepetitions;
  if (log.weight === null) return null;
  const weight = convertWeight(log.weight, log.weightUnit, unit);
  return metric === "topWeight" ? weight : weight * totalRepetitions;
}

// Un punto por día: el máximo para el peso y la suma para volumen y repeticiones.
export function buildProgressSeries(
  logs: readonly ExerciseLog[],
  metric: ProgressMetric,
): ProgressSeries {
  const unit = pickDisplayUnit(logs);
  const valuesByDate = new Map<string, number>();
  for (const log of logs) {
    const value = metricValue(log, metric, unit);
    if (value === null) continue;
    const current = valuesByDate.get(log.performedOn);
    if (current === undefined) valuesByDate.set(log.performedOn, value);
    else
      valuesByDate.set(
        log.performedOn,
        metric === "topWeight" ? Math.max(current, value) : current + value,
      );
  }
  const points = [...valuesByDate.entries()]
    .map(([date, value]) => ({ date, value }))
    .sort((first, second) => first.date.localeCompare(second.date));
  return { metric, unit: metric === "repetitions" ? null : unit, points };
}

export function summarizeProgress(
  logs: readonly ExerciseLog[],
  points: readonly ProgressPoint[],
): ProgressSummary {
  let best: ProgressPoint | null = null;
  for (const point of points) if (!best || point.value > best.value) best = point;
  return {
    sessionCount: new Set(logs.map((log) => log.performedOn)).size,
    latest: points.at(-1) ?? null,
    best,
  };
}
