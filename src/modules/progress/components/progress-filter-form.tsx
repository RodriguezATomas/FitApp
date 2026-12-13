import Form from "next/form";
import { getMessages } from "@/i18n";
import type { ExerciseOption } from "@/modules/routines";
import { Button, SelectField } from "@/shared/ui";
import {
  EXERCISE_QUERY_PARAM,
  METRIC_QUERY_PARAM,
  PROGRESS_METRICS,
  PROGRESS_PATH,
  PROGRESS_RANGE_DAYS,
  RANGE_QUERY_PARAM,
} from "../constants";
import type { ProgressFilters, ProgressRange } from "../progress.types";

interface ProgressFilterFormProps {
  exercises: ExerciseOption[];
  selectedExerciseId: string;
  filters: ProgressFilters;
}

// Formulario GET: los filtros quedan en la URL y la navegación es del lado del cliente.
export function ProgressFilterForm({
  exercises,
  selectedExerciseId,
  filters,
}: ProgressFilterFormProps) {
  const { progress } = getMessages();
  const ranges = Object.keys(PROGRESS_RANGE_DAYS) as ProgressRange[];
  return (
    <Form
      key={`${selectedExerciseId}-${filters.range}-${filters.metric}`}
      action={PROGRESS_PATH}
      aria-label={progress.filtersLabel}
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end"
    >
      <SelectField
        id="progress-filter-exercise"
        name={EXERCISE_QUERY_PARAM}
        label={progress.exerciseFilterLabel}
        defaultValue={selectedExerciseId}
      >
        {exercises.map((exercise) => (
          <option key={exercise.id} value={exercise.id}>
            {exercise.name}
          </option>
        ))}
      </SelectField>
      <SelectField
        id="progress-filter-range"
        name={RANGE_QUERY_PARAM}
        label={progress.rangeFilterLabel}
        defaultValue={filters.range}
      >
        {ranges.map((range) => (
          <option key={range} value={range}>
            {progress.rangeLabels[range]}
          </option>
        ))}
      </SelectField>
      <SelectField
        id="progress-filter-metric"
        name={METRIC_QUERY_PARAM}
        label={progress.metricFilterLabel}
        defaultValue={filters.metric}
      >
        {PROGRESS_METRICS.map((metric) => (
          <option key={metric} value={metric}>
            {progress.metricLabels[metric]}
          </option>
        ))}
      </SelectField>
      <Button type="submit" variant="secondary" className="sm:justify-self-start">
        {progress.applyFilters}
      </Button>
    </Form>
  );
}
