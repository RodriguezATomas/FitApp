"use client";

import { useFormStatus } from "react-dom";
import type { ComponentProps } from "react";
import { Button } from "./button";
import { Spinner } from "./spinner";
import type { ButtonVariant } from "./styles";

interface SubmitButtonProps extends Omit<ComponentProps<"button">, "type"> {
  pendingLabel: string;
  variant?: ButtonVariant;
  // Para formularios enviados con startTransition, donde useFormStatus no detecta el envío.
  isPending?: boolean;
}

export function SubmitButton({
  children,
  pendingLabel,
  disabled,
  isPending,
  onClick,
  ...props
}: SubmitButtonProps) {
  const formStatus = useFormStatus();
  const pending = isPending ?? formStatus.pending;
  return (
    <Button
      type="submit"
      disabled={disabled}
      // Mientras envía se usa aria-disabled y no disabled, para que el foco no salte al inicio de la página.
      aria-disabled={pending || undefined}
      aria-busy={pending || undefined}
      onClick={(event) => {
        if (pending) event.preventDefault();
        else onClick?.(event);
      }}
      {...props}
    >
      {pending ? (
        <>
          <Spinner label={pendingLabel} />
          <span aria-hidden="true">{pendingLabel}</span>
        </>
      ) : (
        children
      )}
    </Button>
  );
}
