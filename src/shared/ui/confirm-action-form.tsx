"use client";

import { useActionState, useEffect, useRef } from "react";
import { INITIAL_ACTION_STATE, type ActionState } from "@/shared/lib/action-state";
import { Button } from "./button";
import { ConfirmDialogShell } from "./confirm-dialog";
import { FormMessage } from "./form-message";
import type { ButtonVariant } from "./styles";
import { SubmitButton } from "./submit-button";

interface ConfirmActionFormProps {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  hiddenFields: Record<string, string>;
  triggerLabel: string;
  triggerAccessibleLabel?: string;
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
  triggerAccessibleLabel,
  triggerVariant = "danger",
  title,
  description,
  confirmLabel,
  pendingLabel,
  cancelLabel,
}: ConfirmActionFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction] = useActionState(action, INITIAL_ACTION_STATE);

  useEffect(() => {
    if (state.status === "success") dialogRef.current?.close();
  }, [state]);

  return (
    <>
      <Button
        variant={triggerVariant}
        aria-label={triggerAccessibleLabel}
        onClick={() => dialogRef.current?.showModal()}
      >
        {triggerLabel}
      </Button>
      <ConfirmDialogShell dialogRef={dialogRef} title={title} description={description}>
        <form action={formAction} className="space-y-4">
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
      </ConfirmDialogShell>
    </>
  );
}
