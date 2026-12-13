"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import { INITIAL_ACTION_STATE, type ActionState } from "@/shared/lib/action-state";
import { Button } from "./button";
import { FormMessage } from "./form-message";
import type { ButtonVariant } from "./styles";
import { SubmitButton } from "./submit-button";

interface ConfirmActionFormProps {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  hiddenFields: Record<string, string>;
  triggerLabel: string;
  triggerVariant?: ButtonVariant;
  title: string;
  description: string;
  confirmLabel: string;
  pendingLabel: string;
  cancelLabel: string;
}

export function ConfirmActionForm({
  action,
  hiddenFields,
  triggerLabel,
  triggerVariant = "danger",
  title,
  description,
  confirmLabel,
  pendingLabel,
  cancelLabel,
}: ConfirmActionFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [state, formAction] = useActionState(action, INITIAL_ACTION_STATE);

  useEffect(() => {
    if (state.status === "success") dialogRef.current?.close();
  }, [state]);

  return (
    <>
      <Button variant={triggerVariant} onClick={() => dialogRef.current?.showModal()}>
        {triggerLabel}
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="border-border bg-surface text-foreground m-auto w-[min(32rem,calc(100%-2rem))] rounded-xl border p-6 backdrop:bg-slate-950/60"
      >
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        <p id={descriptionId} className="text-muted mt-2 text-sm">
          {description}
        </p>
        <form action={formAction} className="mt-6 space-y-4">
          {Object.entries(hiddenFields).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <FormMessage state={state} />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => dialogRef.current?.close()}>
              {cancelLabel}
            </Button>
            <SubmitButton variant="danger" pendingLabel={pendingLabel}>
              {confirmLabel}
            </SubmitButton>
          </div>
        </form>
      </dialog>
    </>
  );
}
