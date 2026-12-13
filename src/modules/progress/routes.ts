import {
  DEFAULT_PROGRESS_METRIC,
  DEFAULT_PROGRESS_RANGE,
  EDIT_SEGMENT,
  EXERCISE_QUERY_PARAM,
  LOGS_SEGMENT,
  METRIC_QUERY_PARAM,
  PAGE_QUERY_PARAM,
  PROGRESS_PATH,
  RANGE_QUERY_PARAM,
} from "./constants";
import type { ProgressFilters } from "./progress.types";

export function progressPath(filters: Partial<ProgressFilters> = {}): string {
  const params = new URLSearchParams();
  if (filters.exerciseId) params.set(EXERCISE_QUERY_PARAM, filters.exerciseId);
  if (filters.range && filters.range !== DEFAULT_PROGRESS_RANGE)
    params.set(RANGE_QUERY_PARAM, filters.range);
  if (filters.metric && filters.metric !== DEFAULT_PROGRESS_METRIC)
    params.set(METRIC_QUERY_PARAM, filters.metric);
  if (filters.page && filters.page > 1) params.set(PAGE_QUERY_PARAM, String(filters.page));
  const query = params.toString();
  return query ? `${PROGRESS_PATH}?${query}` : PROGRESS_PATH;
}

export function exerciseLogEditPath(logId: string): string {
  return `${PROGRESS_PATH}/${LOGS_SEGMENT}/${logId}/${EDIT_SEGMENT}`;
}
