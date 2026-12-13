import "server-only";
import { cache } from "react";
import { listExerciseOptions } from "@/modules/routines/server";
import { ServiceError } from "@/shared/lib/service-error";
import { assertWithinRateLimit } from "@/shared/security/server";
import { createServerSupabaseClient, toServiceError } from "@/shared/supabase/server";
import type { Tables } from "@/shared/supabase";
import { PROGRESS_MAX_LOGS, PROGRESS_WRITE_RATE_LIMIT_SCOPE } from "./constants";
import { rangeStartDate } from "./progress-filters";
import { buildProgressSeries, hasMixedWeightUnits, summarizeProgress } from "./progress-series";
import type { ExerciseLogValues, NewExerciseLogInput } from "./progress.schemas";
import type { ExerciseLog, ExerciseLogsResult, ProgressFilters } from "./progress.types";

const LOG_COLUMNS = "id, exercise_id, performed_on, weight, weight_unit, sets, repetitions, notes";

type ExerciseLogRow = Pick<
  Tables<"exercise_logs">,
  | "id"
  | "exercise_id"
  | "performed_on"
  | "weight"
  | "weight_unit"
  | "sets"
  | "repetitions"
  | "notes"
>;

function mapExerciseLog(row: ExerciseLogRow): ExerciseLog {
  return {
    id: row.id,
    exerciseId: row.exercise_id,
    performedOn: row.performed_on,
    weight: row.weight === null ? null : Number(row.weight),
    weightUnit: row.weight_unit,
    sets: row.sets,
    repetitions: row.repetitions,
    notes: row.notes,
  };
}

function toLogColumns(values: ExerciseLogValues) {
  return {
    performed_on: values.performedOn,
    weight: values.weight,
    weight_unit: values.weightUnit,
    sets: values.sets,
    repetitions: values.repetitions,
    notes: values.notes,
  };
}

// Se pide un registro extra para saber si el límite dejó registros afuera.
export async function listExerciseLogs(
  exerciseId: string,
  fromDate: string | null,
): Promise<ExerciseLogsResult> {
  const supabase = await createServerSupabaseClient();
  let query = supabase.from("exercise_logs").select(LOG_COLUMNS).eq("exercise_id", exerciseId);
  if (fromDate) query = query.gte("performed_on", fromDate);
  const { data, error } = await query
    .order("performed_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(PROGRESS_MAX_LOGS + 1);
  if (error) throw toServiceError(error);
  return {
    logs: data.slice(0, PROGRESS_MAX_LOGS).map(mapExerciseLog),
    isTruncated: data.length > PROGRESS_MAX_LOGS,
  };
}

export async function getLatestLoggedExerciseId(): Promise<string | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("exercise_logs")
    .select("exercise_id")
    .order("performed_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw toServiceError(error);
  return data?.exercise_id ?? null;
}

export const getExerciseLog = cache(async (logId: string): Promise<ExerciseLog | null> => {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("exercise_logs")
    .select(LOG_COLUMNS)
    .eq("id", logId)
    .maybeSingle();
  if (error) throw toServiceError(error);
  return data ? mapExerciseLog(data) : null;
});

// Arma todo lo que muestra la página: ejercicio elegido, registros del período, serie y resumen.
export async function getProgressOverview(filters: ProgressFilters, today: string) {
  const exercises = await listExerciseOptions();
  const requestedExercise = exercises.find((exercise) => exercise.id === filters.exerciseId);
  const fallbackExerciseId = requestedExercise ? null : await getLatestLoggedExerciseId();
  const selectedExercise =
    requestedExercise ??
    exercises.find((exercise) => exercise.id === fallbackExerciseId) ??
    exercises[0] ??
    null;
  if (!selectedExercise) return { exercises, selectedExercise: null } as const;

  const { logs, isTruncated } = await listExerciseLogs(
    selectedExercise.id,
    rangeStartDate(filters.range, today),
  );
  const series = buildProgressSeries(logs, filters.metric);
  return {
    exercises,
    selectedExercise,
    logs,
    isTruncated,
    series,
    summary: summarizeProgress(logs, series.points),
    hasMixedUnits: series.unit !== null && hasMixedWeightUnits(logs),
  } as const;
}

export async function createExerciseLog(input: NewExerciseLogInput): Promise<string> {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, PROGRESS_WRITE_RATE_LIMIT_SCOPE);
  const { data, error } = await supabase
    .from("exercise_logs")
    .insert({ exercise_id: input.exerciseId, ...toLogColumns(input) })
    .select("id")
    .single();
  if (error) throw toServiceError(error);
  return data.id;
}

export async function updateExerciseLog(logId: string, values: ExerciseLogValues): Promise<string> {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, PROGRESS_WRITE_RATE_LIMIT_SCOPE);
  const { data, error } = await supabase
    .from("exercise_logs")
    .update(toLogColumns(values))
    .eq("id", logId)
    .select("exercise_id")
    .maybeSingle();
  if (error) throw toServiceError(error);
  if (!data) throw new ServiceError("not_found");
  return data.exercise_id;
}

export async function deleteExerciseLog(logId: string): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, PROGRESS_WRITE_RATE_LIMIT_SCOPE);
  const { data, error } = await supabase
    .from("exercise_logs")
    .delete()
    .eq("id", logId)
    .select("id")
    .maybeSingle();
  if (error) throw toServiceError(error);
  if (!data) throw new ServiceError("not_found");
}
