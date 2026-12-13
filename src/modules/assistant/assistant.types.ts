import type { ActionState } from "@/shared/lib/action-state";
import type { ASSISTANT_ROLES } from "./constants";

export type AssistantRole = (typeof ASSISTANT_ROLES)[number];

export interface AssistantMessage {
  role: AssistantRole;
  content: string;
}

export interface AssistantRequest {
  question: string;
  includeRoutines: boolean;
  history: AssistantMessage[];
}

export interface AssistantReply {
  answer: string;
  isTruncated: boolean;
}

export interface AssistantActionResult extends ActionState {
  reply?: AssistantReply;
}

export interface AssistantRoutineExercise {
  name: string;
  muscleGroups: string[];
  difficulty: string | null;
  sets: number | null;
  repetitions: number | null;
  restSeconds: number | null;
}

export interface AssistantRoutine {
  name: string;
  exercises: AssistantRoutineExercise[];
}
