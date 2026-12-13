import type { EXERCISE_DIFFICULTIES, MOVE_DIRECTIONS, MUSCLE_GROUPS } from "./constants";

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];
export type ExerciseDifficulty = (typeof EXERCISE_DIFFICULTIES)[number];
export type MoveDirection = (typeof MOVE_DIRECTIONS)[number];

export interface Exercise {
  id: string;
  name: string;
  muscleGroups: MuscleGroup[];
  difficulty: ExerciseDifficulty | null;
  notes: string | null;
  videoUrl: string | null;
  videoPath: string | null;
  updatedAt: string;
}

export interface ExerciseOption {
  id: string;
  name: string;
}

export interface RoutineSummary {
  id: string;
  name: string;
  description: string | null;
  exerciseCount: number;
  updatedAt: string;
}

export interface RoutineItem {
  id: string;
  position: number;
  sets: number | null;
  repetitions: number | null;
  restSeconds: number | null;
  notes: string | null;
  exercise: Pick<Exercise, "id" | "name" | "muscleGroups" | "difficulty">;
}

export interface RoutineDetail {
  id: string;
  name: string;
  description: string | null;
  items: RoutineItem[];
}

export type EmbeddedVideo =
  | { kind: "youtube"; embedUrl: string }
  | { kind: "vimeo"; embedUrl: string }
  | { kind: "external"; url: string };

export type VideoContainer = "mp4" | "webm" | "quicktime";

export interface VideoUploadTicket {
  path: string;
  token: string;
}
