import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { isServiceError } from "@/shared/lib/service-error";
import { readAssistantReply } from "./assistant-response";
import { ASSISTANT_ERROR_REASONS } from "./constants";

type Content = Anthropic.Beta.BetaMessage["content"];

const textBlock = (text: string) => ({ type: "text", text, citations: null }) as Content[number];
const thinkingBlock = { type: "thinking", thinking: "", signature: "x" } as Content[number];

function reasonOf(run: () => unknown): string | undefined {
  try {
    run();
  } catch (error) {
    return isServiceError(error) ? error.reason : "otro error";
  }
  return undefined;
}

describe("readAssistantReply", () => {
  it("une los bloques de texto e ignora el razonamiento", () => {
    expect(
      readAssistantReply({
        stop_reason: "end_turn",
        content: [thinkingBlock, textBlock("Descansá "), textBlock("2 minutos.")],
      }),
    ).toEqual({ answer: "Descansá 2 minutos.", isTruncated: false });
  });

  it("marca la respuesta como incompleta si llegó al límite", () => {
    expect(
      readAssistantReply({ stop_reason: "max_tokens", content: [textBlock("Primero…")] }),
    ).toEqual({ answer: "Primero…", isTruncated: true });
  });

  it("no muestra texto parcial cuando el modelo se niega", () => {
    expect(
      reasonOf(() =>
        readAssistantReply({ stop_reason: "refusal", content: [textBlock("Parcial")] }),
      ),
    ).toBe(ASSISTANT_ERROR_REASONS.refused);
  });

  it("informa cuando no hay texto para mostrar", () => {
    expect(
      reasonOf(() => readAssistantReply({ stop_reason: "end_turn", content: [thinkingBlock] })),
    ).toBe(ASSISTANT_ERROR_REASONS.incomplete);
  });
});
