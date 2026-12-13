"use server";

import { getMessages } from "@/i18n";
import { getAuthorizedUser } from "@/modules/auth/server";
import { errorState, validationErrorState } from "@/shared/lib/action-state";
import { toActionErrorState } from "@/shared/lib/server";
import { assistantRequestSchema } from "../assistant.schemas";
import { askAssistant } from "../assistant.service";
import type { AssistantActionResult } from "../assistant.types";
import { ASSISTANT_ERROR_REASONS } from "../constants";

function assistantErrorMessages(): Record<string, string> {
  const { assistant } = getMessages();
  return {
    [ASSISTANT_ERROR_REASONS.notConfigured]: assistant.notConfigured,
    [ASSISTANT_ERROR_REASONS.providerUnavailable]: assistant.providerUnavailable,
    [ASSISTANT_ERROR_REASONS.refused]: assistant.refused,
    [ASSISTANT_ERROR_REASONS.incomplete]: assistant.incomplete,
  };
}

// Se invoca desde el chat con un objeto, no con un formulario, porque el historial vive en el navegador.
export async function askAssistantAction(input: unknown): Promise<AssistantActionResult> {
  const { common } = getMessages();
  if (!(await getAuthorizedUser())) return errorState(common.sessionExpired);
  const parsed = assistantRequestSchema.safeParse(input);
  if (!parsed.success) return validationErrorState(common.formHasErrors, parsed.error);
  try {
    return { status: "success", reply: await askAssistant(parsed.data) };
  } catch (error) {
    return toActionErrorState("askAssistantAction", error, assistantErrorMessages());
  }
}
