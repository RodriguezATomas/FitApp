import "server-only";
import { cache } from "react";
import { ServiceError } from "@/shared/lib/service-error";
import { assertWithinRateLimit } from "@/shared/security/server";
import {
  createServerSupabaseClient,
  toServiceError,
  type AppSupabaseClient,
} from "@/shared/supabase/server";
import type { Tables } from "@/shared/supabase";
import {
  EXERCISE_ERROR_REASONS,
  EXERCISE_VIDEO_BUCKET,
  ROUTINES_WRITE_RATE_LIMIT_SCOPE,
} from "./constants";
import type { ExerciseInput } from "./routines.schemas";
import type { Exercise, ExerciseOption, MuscleGroup } from "./routines.types";

const EXERCISE_COLUMNS =
  "id, name, muscle_groups, difficulty, notes, video_url, video_path, updated_at";

type ExerciseRow = Pick<
  Tables<"exercises">,
  | "id"
  | "name"
  | "muscle_groups"
  | "difficulty"
  | "notes"
  | "video_url"
  | "video_path"
  | "updated_at"
>;

function mapExercise(row: ExerciseRow): Exercise {
  return {
    id: row.id,
    name: row.name,
    muscleGroups: row.muscle_groups as MuscleGroup[],
    difficulty: row.difficulty,
    notes: row.notes,
    videoUrl: row.video_url,
    videoPath: row.video_path,
    updatedAt: row.updated_at,
  };
}

function toExerciseColumns(input: ExerciseInput) {
  return {
    name: input.name,
    muscle_groups: input.muscleGroups,
    difficulty: input.difficulty,
    notes: input.notes,
    video_url: input.videoUrl,
  };
}

export async function listExercises(): Promise<Exercise[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("exercises")
    .select(EXERCISE_COLUMNS)
    .order("name", { ascending: true });
  if (error) throw toServiceError(error);
  return data.map(mapExercise);
}

export async function listExerciseOptions(): Promise<ExerciseOption[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("exercises")
    .select("id, name")
    .order("name", { ascending: true });
  if (error) throw toServiceError(error);
  return data;
}

export const getExercise = cache(async (exerciseId: string): Promise<Exercise | null> => {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("exercises")
    .select(EXERCISE_COLUMNS)
    .eq("id", exerciseId)
    .maybeSingle();
  if (error) throw toServiceError(error);
  return data ? mapExercise(data) : null;
});

export async function countRoutinesUsingExercise(exerciseId: string): Promise<number> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("routine_exercises")
    .select("routine_id")
    .eq("exercise_id", exerciseId);
  if (error) throw toServiceError(error);
  return new Set(data.map((row) => row.routine_id)).size;
}

export async function createExercise(input: ExerciseInput): Promise<string> {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, ROUTINES_WRITE_RATE_LIMIT_SCOPE);
  const { data, error } = await supabase
    .from("exercises")
    .insert(toExerciseColumns(input))
    .select("id")
    .single();
  if (error) throw toServiceError(error);
  return data.id;
}

export async function updateExercise(exerciseId: string, input: ExerciseInput): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, ROUTINES_WRITE_RATE_LIMIT_SCOPE);
  const current = await getExercise(exerciseId);
  if (!current) throw new ServiceError("not_found");
  if (input.videoUrl && current.videoPath) {
    throw new ServiceError("invalid_input", {
      reason: EXERCISE_ERROR_REASONS.videoUrlBlockedByUpload,
    });
  }
  const { error } = await supabase
    .from("exercises")
    .update(toExerciseColumns(input))
    .eq("id", exerciseId);
  if (error) throw toServiceError(error);
}

async function removeExerciseFolder(
  supabase: AppSupabaseClient,
  userId: string,
  exerciseId: string,
): Promise<void> {
  const folder = `${userId}/${exerciseId}`;
  const { data, error } = await supabase.storage.from(EXERCISE_VIDEO_BUCKET).list(folder);
  if (error) throw new ServiceError("unexpected", { detail: "video folder listing failed" });
  if (data.length === 0) return;
  const paths = data.map((file) => `${folder}/${file.name}`);
  const { error: removeError } = await supabase.storage.from(EXERCISE_VIDEO_BUCKET).remove(paths);
  if (removeError) throw new ServiceError("unexpected", { detail: "video removal failed" });
}

// Borra primero los archivos (incluidas subidas sin finalizar) para no dejar videos huérfanos.
export async function deleteExercise(userId: string, exerciseId: string): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, ROUTINES_WRITE_RATE_LIMIT_SCOPE);
  const current = await getExercise(exerciseId);
  if (!current) throw new ServiceError("not_found");
  await removeExerciseFolder(supabase, userId, exerciseId);
  const { error } = await supabase.from("exercises").delete().eq("id", exerciseId);
  if (error) throw toServiceError(error);
}
