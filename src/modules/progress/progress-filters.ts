import { shiftIsoDate } from "@/shared/lib/dates";
import { z } from "@/shared/validation";
import {
  DEFAULT_PROGRESS_METRIC,
  DEFAULT_PROGRESS_RANGE,
  EXERCISE_QUERY_PARAM,
  METRIC_QUERY_PARAM,
  PAGE_QUERY_PARAM,
  PROGRESS_METRICS,
  PROGRESS_RANGE_DAYS,
  RANGE_QUERY_PARAM,
} from "./constants";
import type { ProgressFilters, ProgressMetric, ProgressRange } from "./progress.types";

const FIRST_PAGE = 1;

type SearchParamValue = string | string[] | undefined;

function firstValue(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function isProgressMetric(value: string | undefined): value is ProgressMetric {
  return PROGRESS_METRICS.some((metric) => metric === value);
}

function isProgressRange(value: string | undefined): value is ProgressRange {
  return value !== undefined && Object.hasOwn(PROGRESS_RANGE_DAYS, value);
}

// Los parámetros inválidos se ignoran y se usan los valores por defecto.
export function parseProgressFilters(
  searchParams: Record<string, SearchParamValue>,
): ProgressFilters {
  const exerciseId = z.uuid().safeParse(firstValue(searchParams[EXERCISE_QUERY_PARAM]));
  const metric = firstValue(searchParams[METRIC_QUERY_PARAM]);
  const range = firstValue(searchParams[RANGE_QUERY_PARAM]);
  const page = z.coerce
    .number()
    .int()
    .min(FIRST_PAGE)
    .safeParse(firstValue(searchParams[PAGE_QUERY_PARAM]));
  return {
    exerciseId: exerciseId.success ? exerciseId.data : undefined,
    metric: isProgressMetric(metric) ? metric : DEFAULT_PROGRESS_METRIC,
    range: isProgressRange(range) ? range : DEFAULT_PROGRESS_RANGE,
    page: page.success ? page.data : FIRST_PAGE,
  };
}

// El período incluye el día de hoy.
export function rangeStartDate(range: ProgressRange, today: string): string | null {
  const days = PROGRESS_RANGE_DAYS[range];
  return days === null ? null : shiftIsoDate(today, -(days - 1));
}
