import { getMessages } from "@/i18n";
import { requiredText, z } from "@/shared/validation";
import {
  ASSISTANT_ROLES,
  HISTORY_MAX_MESSAGES,
  HISTORY_MESSAGE_MAX_LENGTH,
  QUESTION_MAX_LENGTH,
} from "./constants";
import type { AssistantMessage } from "./assistant.types";

const { assistant } = getMessages();

// El historial lo guarda el navegador: se exige que alterne usuario y asistente, empezando por el usuario.
function isAlternatingHistory(history: AssistantMessage[]): boolean {
  return (
    history.length % 2 === 0 &&
    history.every((message, index) => message.role === ASSISTANT_ROLES[index % 2])
  );
}

const assistantMessageSchema = z.object({
  role: z.enum(ASSISTANT_ROLES),
  content: z.string().trim().min(1).max(HISTORY_MESSAGE_MAX_LENGTH),
});

export const assistantHistorySchema = z
  .array(assistantMessageSchema)
  .max(HISTORY_MAX_MESSAGES)
  .refine(isAlternatingHistory, { error: assistant.invalidHistory });

export const assistantRequestSchema = z.object({
  question: requiredText(QUESTION_MAX_LENGTH),
  includeRoutines: z.boolean(),
  history: assistantHistorySchema,
});
