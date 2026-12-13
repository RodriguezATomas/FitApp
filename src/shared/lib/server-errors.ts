import "server-only";
import { getMessages } from "@/i18n";
import { errorState, type ActionState } from "./action-state";
import { isServiceError, type ServiceErrorCode } from "./service-error";

const MAX_LOGGED_MESSAGE_LENGTH = 300;
const LOGGED_ERROR_CODES: readonly ServiceErrorCode[] = ["unexpected", "unavailable"];

// Registra solo el contexto, el código y un mensaje acotado: nunca datos del formulario ni tokens.
export function logServerError(context: string, error: unknown): void {
  const details =
    typeof error === "object" && error !== null
      ? {
          name: (error as { name?: unknown }).name,
          code: (error as { code?: unknown }).code,
          message: String((error as { message?: unknown }).message ?? "").slice(
            0,
            MAX_LOGGED_MESSAGE_LENGTH,
          ),
        }
      : { message: String(error).slice(0, MAX_LOGGED_MESSAGE_LENGTH) };
  console.error(`[${context}]`, details);
}

function getServiceErrorMessage(code: ServiceErrorCode): string {
  const { common } = getMessages();
  const messagesByCode: Record<ServiceErrorCode, string> = {
    unauthenticated: common.sessionExpired,
    not_found: common.notFoundOrForbidden,
    rate_limited: common.rateLimited,
    invalid_input: common.formHasErrors,
    unavailable: common.featureUnavailable,
    unexpected: common.genericError,
  };
  return messagesByCode[code];
}

export function toActionErrorState(
  context: string,
  error: unknown,
  messagesByReason: Readonly<Record<string, string>> = {},
): ActionState {
  if (!isServiceError(error)) {
    logServerError(context, error);
    return errorState(getServiceErrorMessage("unexpected"));
  }
  if (error.reason && messagesByReason[error.reason]) {
    return { ...errorState(messagesByReason[error.reason]), reason: error.reason };
  }
  if (LOGGED_ERROR_CODES.includes(error.code)) logServerError(context, error);
  return errorState(getServiceErrorMessage(error.code));
}
