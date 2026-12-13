import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { hasServerSecret, requireServerSecret } from "@/shared/config/server";
import { logServerError } from "@/shared/lib/server";
import { isServiceError, ServiceError } from "@/shared/lib/service-error";
import { assertWithinRateLimit } from "@/shared/security/server";
import { createServerSupabaseClient, type AppSupabaseClient } from "@/shared/supabase/server";
import { ASSISTANT_SYSTEM_PROMPT, formatRoutineContext } from "./assistant-prompt";
import { readAssistantReply } from "./assistant-response";
import type { AssistantReply, AssistantRequest, AssistantRoutine } from "./assistant.types";
import {
  ANTHROPIC_API_KEY_ENV,
  ASSISTANT_DAILY_RATE_LIMIT_SCOPE,
  ASSISTANT_EFFORT,
  ASSISTANT_ERROR_REASONS,
  ASSISTANT_FALLBACK_BETA,
  ASSISTANT_FALLBACK_MODE,
  ASSISTANT_HOURLY_RATE_LIMIT_SCOPE,
  ASSISTANT_MAX_OUTPUT_TOKENS,
  ASSISTANT_MAX_RETRIES,
  ASSISTANT_MODEL,
  ASSISTANT_REQUEST_TIMEOUT_MS,
  ROUTINE_CONTEXT_MAX_EXERCISES,
  ROUTINE_CONTEXT_MAX_ROUTINES,
} from "./constants";

const ROUTINE_CONTEXT_COLUMNS =
  "name, routine_exercises(position, sets, repetitions, rest_seconds, exercises(name, muscle_groups, difficulty))";

let anthropicClient: Anthropic | undefined;

function getAnthropicClient(): Anthropic {
  anthropicClient ??= new Anthropic({
    apiKey: requireServerSecret(ANTHROPIC_API_KEY_ENV),
    timeout: ASSISTANT_REQUEST_TIMEOUT_MS,
    maxRetries: ASSISTANT_MAX_RETRIES,
  });
  return anthropicClient;
}

export function isAssistantConfigured(): boolean {
  return hasServerSecret(ANTHROPIC_API_KEY_ENV);
}

// Solo se leen campos de entrenamiento: las notas libres pueden tener datos personales y no se envían.
async function loadRoutinesForContext(supabase: AppSupabaseClient): Promise<AssistantRoutine[]> {
  const { data, error } = await supabase
    .from("routines")
    .select(ROUTINE_CONTEXT_COLUMNS)
    .order("updated_at", { ascending: false })
    .order("position", { referencedTable: "routine_exercises", ascending: true })
    .limit(ROUTINE_CONTEXT_MAX_ROUTINES)
    .limit(ROUTINE_CONTEXT_MAX_EXERCISES, { referencedTable: "routine_exercises" });
  if (error) throw new ServiceError("unexpected", { detail: `routine context: ${error.code}` });
  return data.map((routine) => ({
    name: routine.name,
    exercises: routine.routine_exercises.flatMap((item) =>
      item.exercises
        ? [
            {
              name: item.exercises.name,
              muscleGroups: item.exercises.muscle_groups,
              difficulty: item.exercises.difficulty,
              sets: item.sets,
              repetitions: item.repetitions,
              restSeconds: item.rest_seconds,
            },
          ]
        : [],
    ),
  }));
}

function buildMessages(
  request: AssistantRequest,
  routineContext: string | undefined,
): Anthropic.Beta.BetaMessageParam[] {
  const question: Anthropic.Beta.BetaMessageParam = {
    role: "user",
    content: routineContext
      ? [
          { type: "text", text: routineContext },
          { type: "text", text: request.question },
        ]
      : request.question,
  };
  return [...request.history, question];
}

function toProviderError(error: unknown): ServiceError {
  if (error instanceof Anthropic.APIError) {
    return new ServiceError("unavailable", { reason: ASSISTANT_ERROR_REASONS.providerUnavailable });
  }
  return new ServiceError("unexpected", { detail: "assistant request failed" });
}

export async function askAssistant(request: AssistantRequest): Promise<AssistantReply> {
  if (!isAssistantConfigured()) {
    throw new ServiceError("unavailable", { reason: ASSISTANT_ERROR_REASONS.notConfigured });
  }
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, ASSISTANT_HOURLY_RATE_LIMIT_SCOPE);
  await assertWithinRateLimit(supabase, ASSISTANT_DAILY_RATE_LIMIT_SCOPE);
  const routineContext = request.includeRoutines
    ? formatRoutineContext(await loadRoutinesForContext(supabase))
    : undefined;
  try {
    const response = await getAnthropicClient().beta.messages.create({
      model: ASSISTANT_MODEL,
      max_tokens: ASSISTANT_MAX_OUTPUT_TOKENS,
      betas: [ASSISTANT_FALLBACK_BETA],
      fallbacks: ASSISTANT_FALLBACK_MODE,
      output_config: { effort: ASSISTANT_EFFORT },
      system: ASSISTANT_SYSTEM_PROMPT,
      messages: buildMessages(request, routineContext),
    });
    return readAssistantReply(response);
  } catch (error) {
    if (isServiceError(error)) throw error;
    // Se registra el tipo y el estado del error del proveedor, nunca la consulta ni la respuesta.
    logServerError("askAssistant", error);
    throw toProviderError(error);
  }
}
