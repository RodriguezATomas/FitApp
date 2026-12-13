import type { PROGRESS_METRICS, PROGRESS_RANGE_DAYS, WEIGHT_UNITS } from "./constants";

export type WeightUnit = (typeof WEIGHT_UNITS)[number];
export type ProgressMetric = (typeof PROGRESS_METRICS)[number];
export type ProgressRange = keyof typeof PROGRESS_RANGE_DAYS;

export interface ExerciseLog {
  id: string;
  exerciseId: string;
  performedOn: string;
  weight: number | null;
  weightUnit: WeightUnit;
  sets: number;
  repetitions: number;
  notes: string | null;
}

export interface ProgressPoint {
  date: string;
  value: number;
}

export interface ProgressSeries {
  metric: ProgressMetric;
  unit: WeightUnit | null;
  points: ProgressPoint[];
}

export interface ProgressSummary {
  sessionCount: number;
  latest: ProgressPoint | null;
  best: ProgressPoint | null;
}

export interface ProgressFilters {
  exerciseId: string | undefined;
  metric: ProgressMetric;
  range: ProgressRange;
  page: number;
}

export interface ExerciseLogsResult {
  logs: ExerciseLog[];
  isTruncated: boolean;
}
