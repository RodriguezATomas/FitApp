"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { getMessages } from "@/i18n";
import { formDataToRecord, parseFormValues } from "@/shared/lib/form-validation";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import { Alert, Button, useFormFeedback } from "@/shared/ui";
import { getAuthErrorMessage } from "../auth-errors";
import { createNewPasswordSchema } from "../auth.schemas";
import { DEFAULT_AUTHENTICATED_PATH } from "../constants";
import { NewPasswordFields } from "./new-password-fields";

export function ResetPasswordForm({ email }: { email: string }) {
  const { auth, common } = getMessages();
  const router = useRouter();
  const feedback = useFormFeedback();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseFormValues(
      createNewPasswordSchema(email),
      formDataToRecord(new FormData(event.currentTarget)),
    );
    if (!parsed.success) return feedback.fail(common.formHasErrors, parsed.fieldErrors);

    feedback.start();
    const { error } = await getBrowserSupabaseClient().auth.updateUser({
      password: parsed.data.password,
    });
    if (error) return feedback.fail(getAuthErrorMessage(error));
    feedback.succeed(auth.resetPasswordSuccess);
    router.replace(DEFAULT_AUTHENTICATED_PATH);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {feedback.errorMessage && <Alert variant="error">{feedback.errorMessage}</Alert>}
      {feedback.successMessage && <Alert variant="success">{feedback.successMessage}</Alert>}
      <NewPasswordFields
        email={email}
        fieldErrors={feedback.fieldErrors}
        passwordLabel={auth.newPasswordLabel}
      />
      <Button
        type="submit"
        className="w-full"
        disabled={feedback.isPending}
        aria-busy={feedback.isPending || undefined}
      >
        {feedback.isPending ? common.saving : auth.resetPasswordSubmit}
      </Button>
    </form>
  );
}
