"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type { ZodType } from "zod";
import {
  INITIAL_ACTION_STATE,
  type ActionState,
  type FieldErrors,
} from "@/shared/lib/action-state";
import { formDataToRecord, parseFormValues } from "@/shared/lib/form-validation";

const INVALID_FIELD_SELECTOR = '[aria-invalid="true"]';

interface ValidatedActionOptions {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  schema: ZodType<unknown>;
  readValues?: (formData: FormData) => unknown;
  resetOnSuccess?: boolean;
}

// Valida en el cliente antes de llamar a la acción; se envía manualmente para no perder lo escrito si el servidor rechaza los datos.
export function useValidatedAction({
  action,
  schema,
  readValues = formDataToRecord,
  resetOnSuccess = false,
}: ValidatedActionOptions) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, dispatch, isPending] = useActionState(action, INITIAL_ACTION_STATE);
  const [clientErrors, setClientErrors] = useState<FieldErrors>();
  const [dismissedState, setDismissedState] = useState<ActionState>();

  useEffect(() => {
    if (resetOnSuccess && state.status === "success") formRef.current?.reset();
  }, [resetOnSuccess, state]);

  // Al volver a escribir se oculta el aviso de éxito anterior para que no parezca del nuevo envío.
  function handleInput() {
    if (state.status === "success" && state !== dismissedState) setDismissedState(state);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const result = parseFormValues(schema, readValues(formData));
    if (!result.success) {
      setClientErrors(result.fieldErrors);
      requestAnimationFrame(() => form.querySelector<HTMLElement>(INVALID_FIELD_SELECTOR)?.focus());
      return;
    }
    setClientErrors(undefined);
    startTransition(() => dispatch(formData));
  }

  return {
    formRef,
    state: state === dismissedState ? INITIAL_ACTION_STATE : state,
    isPending,
    hasClientErrors: clientErrors !== undefined,
    fieldErrors: clientErrors ?? state.fieldErrors ?? {},
    handleInput,
    handleSubmit,
  };
}
