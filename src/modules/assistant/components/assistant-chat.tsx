"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { getMessages } from "@/i18n";
import { groupIssuesByField, type FieldErrors } from "@/shared/lib/action-state";
import {
  Alert,
  CHECKBOX_CLASSES,
  ConfirmButton,
  HINT_CLASSES,
  Spinner,
  SubmitButton,
  TextAreaField,
} from "@/shared/ui";
import { askAssistantAction } from "../actions/assistant.actions";
import { assistantRequestSchema } from "../assistant.schemas";
import type { AssistantMessage, AssistantReply } from "../assistant.types";
import {
  HISTORY_MAX_MESSAGES,
  HISTORY_MESSAGE_MAX_LENGTH,
  INCLUDE_ROUTINES_FIELD,
  QUESTION_FIELD,
  QUESTION_MAX_LENGTH,
  ROUTINE_CONTEXT_MAX_ROUTINES,
} from "../constants";
import { AssistantMessageBubble } from "./assistant-message";

const INVALID_FIELD_SELECTOR = '[aria-invalid="true"]';
const QUESTION_FIELD_ID = "assistant-question";
const INCLUDE_ROUTINES_FIELD_ID = "assistant-include-routines";

interface ConversationEntry extends AssistantMessage {
  id: number;
  isTruncated?: boolean;
}

// Se envían solo los últimos intercambios y recortados, para respetar los límites del servidor.
function toHistory(entries: ConversationEntry[]): AssistantMessage[] {
  return entries.slice(-HISTORY_MAX_MESSAGES).map(({ role, content }) => ({
    role,
    content: content.slice(0, HISTORY_MESSAGE_MAX_LENGTH),
  }));
}

export function AssistantChat() {
  const { assistant, common } = getMessages();
  const [entries, setEntries] = useState<ConversationEntry[]>([]);
  const [pendingQuestion, setPendingQuestion] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const nextEntryId = useRef(0);

  function appendExchange(question: string, reply: AssistantReply) {
    const questionId = nextEntryId.current++;
    const answerId = nextEntryId.current++;
    setEntries((current) => [
      ...current,
      { id: questionId, role: "user", content: question },
      { id: answerId, role: "assistant", content: reply.answer, isTruncated: reply.isTruncated },
    ]);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    const parsed = assistantRequestSchema.safeParse({
      question: formData.get(QUESTION_FIELD),
      includeRoutines: formData.get(INCLUDE_ROUTINES_FIELD) === "on",
      history: toHistory(entries),
    });
    if (!parsed.success) {
      setFieldErrors(groupIssuesByField(parsed.error));
      requestAnimationFrame(() => form.querySelector<HTMLElement>(INVALID_FIELD_SELECTOR)?.focus());
      return;
    }
    setFieldErrors({});
    setErrorMessage(undefined);
    setPendingQuestion(parsed.data.question);
    startTransition(async () => {
      const result = await askAssistantAction(parsed.data);
      setPendingQuestion(undefined);
      if (result.status === "success" && result.reply) {
        appendExchange(parsed.data.question, result.reply);
        form.reset();
        return;
      }
      setErrorMessage(result.message ?? common.genericError);
      setFieldErrors(result.fieldErrors ?? {});
    });
  }

  // El botón que abrió el diálogo desaparece con la conversación: el foco pasa al campo de consulta.
  async function startNewConversation() {
    setEntries([]);
    setErrorMessage(undefined);
    requestAnimationFrame(() => document.getElementById(QUESTION_FIELD_ID)?.focus());
    return undefined;
  }

  const hasConversation = entries.length > 0 || pendingQuestion !== undefined;

  return (
    <div className="space-y-6">
      <section aria-label={assistant.conversationLabel}>
        {!hasConversation && (
          <div className="border-border rounded-xl border border-dashed p-6 text-center">
            <p className="font-medium">{assistant.emptyTitle}</p>
            <p className="text-muted mt-1 text-sm">{assistant.emptyDescription}</p>
          </div>
        )}
        <ol role="log" aria-live="polite" className="space-y-4">
          {entries.map((entry) => (
            <li key={entry.id}>
              <AssistantMessageBubble
                role={entry.role}
                content={entry.content}
                isTruncated={entry.isTruncated}
              />
            </li>
          ))}
          {pendingQuestion !== undefined && (
            <>
              <li>
                <AssistantMessageBubble role="user" content={pendingQuestion} />
              </li>
              <li className="text-muted flex items-center gap-2 text-sm">
                <Spinner label={assistant.waitingAnswer} />
                <span aria-hidden="true">{assistant.waitingAnswer}</span>
              </li>
            </>
          )}
        </ol>
      </section>

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <TextAreaField
          id={QUESTION_FIELD_ID}
          name={QUESTION_FIELD}
          label={assistant.questionLabel}
          hint={assistant.questionHint(QUESTION_MAX_LENGTH)}
          errors={fieldErrors[QUESTION_FIELD]}
          maxLength={QUESTION_MAX_LENGTH}
          rows={4}
          required
        />
        <div className="space-y-1.5">
          <div className="flex items-start gap-3">
            <input
              id={INCLUDE_ROUTINES_FIELD_ID}
              name={INCLUDE_ROUTINES_FIELD}
              type="checkbox"
              aria-describedby={`${INCLUDE_ROUTINES_FIELD_ID}-hint`}
              className={`${CHECKBOX_CLASSES} mt-0.5 shrink-0`}
            />
            <label htmlFor={INCLUDE_ROUTINES_FIELD_ID} className="text-sm font-medium">
              {assistant.includeRoutinesLabel}
            </label>
          </div>
          <p id={`${INCLUDE_ROUTINES_FIELD_ID}-hint`} className={`${HINT_CLASSES} ml-8`}>
            {assistant.includeRoutinesHint}
          </p>
          <details className="ml-8 text-sm">
            <summary className="text-primary cursor-pointer font-medium">
              {assistant.includeRoutinesDetailsSummary}
            </summary>
            <p className="text-muted mt-1">
              {assistant.includeRoutinesDetails(ROUTINE_CONTEXT_MAX_ROUTINES)}
            </p>
          </details>
        </div>
        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}
        {fieldErrors.history && <Alert variant="error">{fieldErrors.history.join(" ")}</Alert>}
        <div className="flex flex-wrap gap-2">
          <SubmitButton isPending={isPending} pendingLabel={assistant.submitPending}>
            {assistant.submit}
          </SubmitButton>
          {entries.length > 0 && !isPending && (
            <ConfirmButton
              onConfirm={startNewConversation}
              triggerLabel={assistant.newConversation}
              triggerVariant="secondary"
              title={assistant.newConversationTitle}
              description={assistant.newConversationDescription}
              confirmLabel={assistant.newConversationConfirm}
              pendingLabel={common.saving}
              cancelLabel={common.cancel}
            />
          )}
        </div>
      </form>
    </div>
  );
}
