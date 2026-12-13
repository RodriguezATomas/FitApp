"use client";

import { useState } from "react";
import type { FieldErrors } from "@/shared/lib/action-state";

export function useFormFeedback() {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorMessage, setErrorMessage] = useState<string>();
  const [successMessage, setSuccessMessage] = useState<string>();
  const [isPending, setIsPending] = useState(false);

  function start() {
    setIsPending(true);
    setFieldErrors({});
    setErrorMessage(undefined);
    setSuccessMessage(undefined);
  }

  function fail(message: string, errors: FieldErrors = {}) {
    setIsPending(false);
    setErrorMessage(message);
    setFieldErrors(errors);
  }

  function succeed(message?: string) {
    setIsPending(false);
    setSuccessMessage(message);
  }

  return {
    fieldErrors,
    errorMessage,
    successMessage,
    isPending,
    start,
    fail,
    succeed,
    setIsPending,
  };
}
