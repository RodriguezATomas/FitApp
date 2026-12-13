export const ASSISTANT_PATH = "/assistant";
export const ASSISTANT_PROTECTED_PATHS: readonly string[] = [ASSISTANT_PATH];

export const ASSISTANT_MODEL = "claude-opus-5-5";
// Las consultas de chat no requieren razonamiento profundo: "low" baja el costo y la espera.
export const ASSISTANT_EFFORT = "low";
export const ASSISTANT_MAX_OUTPUT_TOKENS = 4096;
export const ASSISTANT_REQUEST_TIMEOUT_MS = 60_000;
export const ASSISTANT_MAX_RETRIES = 1;
export const ASSISTANT_FALLBACK_BETA = "server-side-fallback-2026-07-01";
export const ASSISTANT_FALLBACK_MODE = "default";
export const ANTHROPIC_API_KEY_ENV = "ANTHROPIC_API_KEY";

export const QUESTION_FIELD = "question";
export const INCLUDE_ROUTINES_FIELD = "includeRoutines";
export const QUESTION_MAX_LENGTH = 1000;
export const HISTORY_MAX_EXCHANGES = 3;
export const HISTORY_MAX_MESSAGES = HISTORY_MAX_EXCHANGES * 2;
export const HISTORY_MESSAGE_MAX_LENGTH = 8000;
export const ROUTINE_CONTEXT_MAX_ROUTINES = 10;
export const ROUTINE_CONTEXT_MAX_EXERCISES = 20;

export const ASSISTANT_ROLES = ["user", "assistant"] as const;
export const ASSISTANT_HOURLY_RATE_LIMIT_SCOPE = "assistant_message";
export const ASSISTANT_DAILY_RATE_LIMIT_SCOPE = "assistant_daily";
export const ASSISTANT_HOURLY_LIMIT = 15;
export const ASSISTANT_DAILY_LIMIT = 40;

export const ASSISTANT_ERROR_REASONS = {
  notConfigured: "assistant_not_configured",
  providerUnavailable: "assistant_provider_unavailable",
  refused: "assistant_refused",
  incomplete: "assistant_incomplete",
} as const;

export const PROVIDER_PRIVACY_URL = "https://www.anthropic.com/legal/privacy";
