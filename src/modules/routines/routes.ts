import {
  EDIT_SEGMENT,
  EXERCISES_PATH,
  NEW_SEGMENT,
  PRESELECTED_EXERCISE_QUERY_PARAM,
  ROUTINE_ID_QUERY_PARAM,
  ROUTINES_PATH,
} from "./constants";

export const routineDetailPath = (routineId: string) => `${ROUTINES_PATH}/${routineId}`;
export const routineEditPath = (routineId: string) =>
  `${ROUTINES_PATH}/${routineId}/${EDIT_SEGMENT}`;
export const newRoutinePath = () => `${ROUTINES_PATH}/${NEW_SEGMENT}`;
export const exerciseDetailPath = (exerciseId: string) => `${EXERCISES_PATH}/${exerciseId}`;
export const exerciseEditPath = (exerciseId: string) =>
  `${EXERCISES_PATH}/${exerciseId}/${EDIT_SEGMENT}`;

export function newExercisePath(routineId?: string): string {
  const basePath = `${EXERCISES_PATH}/${NEW_SEGMENT}`;
  if (!routineId) return basePath;
  return `${basePath}?${new URLSearchParams({ [ROUTINE_ID_QUERY_PARAM]: routineId })}`;
}

export function routineWithPreselectedExercisePath(routineId: string, exerciseId: string): string {
  const query = new URLSearchParams({ [PRESELECTED_EXERCISE_QUERY_PARAM]: exerciseId });
  return `${routineDetailPath(routineId)}?${query}`;
}
