import "server-only";
import { cache } from "react";
import { ServiceError } from "@/shared/lib/service-error";
import { assertWithinRateLimit } from "@/shared/security/server";
import { createServerSupabaseClient, toServiceError } from "@/shared/supabase/server";
import { ROUTINES_WRITE_RATE_LIMIT_SCOPE } from "./constants";
import { moveItemInOrder } from "./routine-order";
import type {
  MoveRoutineItemInput,
  NewRoutineItemInput,
  RoutineInput,
  RoutineItemValues,
} from "./routines.schemas";
import type { MuscleGroup, RoutineDetail, RoutineSummary } from "./routines.types";

const ROUTINE_DETAIL_COLUMNS =
  "id, name, description, routine_exercises(id, position, sets, repetitions, rest_seconds, notes, exercises(id, name, muscle_groups, difficulty))";

function toItemColumns(values: RoutineItemValues) {
  return {
    sets: values.sets,
    repetitions: values.repetitions,
    rest_seconds: values.restSeconds,
    notes: values.notes,
  };
}

async function createWriteClient() {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, ROUTINES_WRITE_RATE_LIMIT_SCOPE);
  return supabase;
}

export async function listRoutines(): Promise<RoutineSummary[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("routines")
    .select("id, name, description, updated_at, routine_exercises(count)")
    .order("name", { ascending: true });
  if (error) throw toServiceError(error);
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    exerciseCount: row.routine_exercises[0]?.count ?? 0,
    updatedAt: row.updated_at,
  }));
}

export const getRoutine = cache(async (routineId: string): Promise<RoutineDetail | null> => {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("routines")
    .select(ROUTINE_DETAIL_COLUMNS)
    .eq("id", routineId)
    .order("position", { referencedTable: "routine_exercises", ascending: true })
    .maybeSingle();
  if (error) throw toServiceError(error);
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    description: data.description,
    items: data.routine_exercises.flatMap((item) =>
      item.exercises
        ? [
            {
              id: item.id,
              position: item.position,
              sets: item.sets,
              repetitions: item.repetitions,
              restSeconds: item.rest_seconds,
              notes: item.notes,
              exercise: {
                id: item.exercises.id,
                name: item.exercises.name,
                muscleGroups: item.exercises.muscle_groups as MuscleGroup[],
                difficulty: item.exercises.difficulty,
              },
            },
          ]
        : [],
    ),
  };
});

export async function createRoutine(input: RoutineInput): Promise<string> {
  const supabase = await createWriteClient();
  const { data, error } = await supabase
    .from("routines")
    .insert({ name: input.name, description: input.description })
    .select("id")
    .single();
  if (error) throw toServiceError(error);
  return data.id;
}

export async function updateRoutine(routineId: string, input: RoutineInput): Promise<void> {
  const supabase = await createWriteClient();
  const { data, error } = await supabase
    .from("routines")
    .update({ name: input.name, description: input.description })
    .eq("id", routineId)
    .select("id");
  if (error) throw toServiceError(error);
  if (data.length === 0) throw new ServiceError("not_found");
}

export async function deleteRoutine(routineId: string): Promise<void> {
  const supabase = await createWriteClient();
  const { data, error } = await supabase.from("routines").delete().eq("id", routineId).select("id");
  if (error) throw toServiceError(error);
  if (data.length === 0) throw new ServiceError("not_found");
}

export async function addRoutineItem(routineId: string, input: NewRoutineItemInput): Promise<void> {
  const supabase = await createWriteClient();
  const { error } = await supabase.from("routine_exercises").insert({
    routine_id: routineId,
    exercise_id: input.exerciseId,
    ...toItemColumns(input),
  });
  if (error) throw toServiceError(error);
}

export async function updateRoutineItem(
  routineId: string,
  itemId: string,
  values: RoutineItemValues,
): Promise<void> {
  const supabase = await createWriteClient();
  const { data, error } = await supabase
    .from("routine_exercises")
    .update(toItemColumns(values))
    .eq("id", itemId)
    .eq("routine_id", routineId)
    .select("id");
  if (error) throw toServiceError(error);
  if (data.length === 0) throw new ServiceError("not_found");
}

export async function removeRoutineItem(routineId: string, itemId: string): Promise<void> {
  const supabase = await createWriteClient();
  const { data, error } = await supabase
    .from("routine_exercises")
    .delete()
    .eq("id", itemId)
    .eq("routine_id", routineId)
    .select("id");
  if (error) throw toServiceError(error);
  if (data.length === 0) throw new ServiceError("not_found");
}

export async function moveRoutineItem({
  routineId,
  itemId,
  direction,
}: MoveRoutineItemInput): Promise<void> {
  const supabase = await createWriteClient();
  const { data, error } = await supabase
    .from("routine_exercises")
    .select("id")
    .eq("routine_id", routineId)
    .order("position", { ascending: true });
  if (error) throw toServiceError(error);
  const reorderedIds = moveItemInOrder(
    data.map((row) => row.id),
    itemId,
    direction,
  );
  if (!reorderedIds) throw new ServiceError("invalid_input");
  const { error: reorderError } = await supabase.rpc("reorder_routine_exercises", {
    p_routine_id: routineId,
    p_ordered_ids: reorderedIds,
  });
  if (reorderError) throw toServiceError(reorderError);
}
