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
  ...props
}: SubmitButtonProps) {
  const formStatus = useFormStatus();
  const pending = isPending ?? formStatus.pending;
  return (
    <Button
      type="submit"
      disabled={pending || disabled}
      aria-busy={pending || undefined}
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
