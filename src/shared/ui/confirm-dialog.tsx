"use client";

import { useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { Alert } from "./alert";
import { Button } from "./button";
import { Spinner } from "./spinner";
import type { ButtonVariant } from "./styles";

interface ConfirmDialogShellProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  title: string;
  description: string;
  children: ReactNode;
}

export function ConfirmDialogShell({
  dialogRef,
  title,
  description,
  children,
}: ConfirmDialogShellProps) {
  const titleId = useId();
  const descriptionId = useId();
  return (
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
      <div className="mt-6">{children}</div>
    </dialog>
  );
}

interface ConfirmButtonProps {
  onConfirm: () => Promise<string | undefined>;
  triggerLabel: string;
  triggerVariant?: ButtonVariant;
  title: string;
  description: string;
  confirmLabel: string;
  pendingLabel: string;
  cancelLabel: string;
}

// Variante para acciones del cliente; onConfirm devuelve un mensaje de error o undefined si salió bien.
export function ConfirmButton({
  onConfirm,
  triggerLabel,
  triggerVariant = "danger",
  title,
  description,
  confirmLabel,
  pendingLabel,
  cancelLabel,
}: ConfirmButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  async function handleConfirm() {
    setIsPending(true);
    setErrorMessage(undefined);
    const error = await onConfirm();
    setIsPending(false);
    if (error) setErrorMessage(error);
    else dialogRef.current?.close();
  }

  return (
    <>
      <Button variant={triggerVariant} onClick={() => dialogRef.current?.showModal()}>
        {triggerLabel}
      </Button>
      <ConfirmDialogShell dialogRef={dialogRef} title={title} description={description}>
        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}
        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => dialogRef.current?.close()}>
            {cancelLabel}
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirm}
            disabled={isPending}
            aria-busy={isPending || undefined}
          >
            {isPending ? <Spinner label={pendingLabel} /> : null}
            {isPending ? pendingLabel : confirmLabel}
          </Button>
        </div>
      </ConfirmDialogShell>
    </>
  );
}
