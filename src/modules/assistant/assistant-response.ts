import type Anthropic from "@anthropic-ai/sdk";
import { ServiceError } from "@/shared/lib/service-error";
import type { AssistantReply } from "./assistant.types";
import { ASSISTANT_ERROR_REASONS } from "./constants";

type AssistantModelResponse = Pick<Anthropic.Beta.BetaMessage, "content" | "stop_reason">;

const TRUNCATING_STOP_REASONS: ReadonlyArray<AssistantModelResponse["stop_reason"]> = [
  "max_tokens",
  "model_context_window_exceeded",
];

export function readAssistantReply(response: AssistantModelResponse): AssistantReply {
  // Se revisa antes que el contenido: una negativa puede traer texto parcial que no debe mostrarse.
  if (response.stop_reason === "refusal") {
    throw new ServiceError("unavailable", { reason: ASSISTANT_ERROR_REASONS.refused });
  }
  const answer = response.content
    .flatMap((block) => (block.type === "text" ? [block.text] : []))
    .join("")
    .trim();
  if (!answer)
    throw new ServiceError("unavailable", { reason: ASSISTANT_ERROR_REASONS.incomplete });
  return { answer, isTruncated: TRUNCATING_STOP_REASONS.includes(response.stop_reason) };
}
