"use client";

import { useState, type FormEvent } from "react";
import { getMessages } from "@/i18n";
import { formDataToRecord, parseFormValues } from "@/shared/lib/form-validation";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import { Alert, Button, TextField, useFormFeedback } from "@/shared/ui";
import { getAuthErrorMessage } from "../auth-errors";
import { createNewPasswordSchema, reauthenticationCodeSchema } from "../auth.schemas";
import { NewPasswordFields } from "./new-password-fields";

const REAUTHENTICATION_NEEDED_CODE = "reauthentication_needed";

export function ChangePasswordForm({ email }: { email: string }) {
  const { auth, accountSecurity, common } = getMessages();
  const feedback = useFormFeedback();
  const [isAwaitingCode, setIsAwaitingCode] = useState(false);
  const [formKey, setFormKey] = useState(0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = formDataToRecord(new FormData(event.currentTarget));
    const parsed = parseFormValues(createNewPasswordSchema(email), values);
    if (!parsed.success) return feedback.fail(common.formHasErrors, parsed.fieldErrors);
    const nonce = isAwaitingCode ? reauthenticationCodeSchema.safeParse(values.nonce) : undefined;
    if (nonce && !nonce.success) {
      return feedback.fail(common.formHasErrors, {
        nonce: [auth.errors.reauthentication_not_valid],
      });
    }

    feedback.start();
    const supabase = getBrowserSupabaseClient();
    const { error } = await supabase.auth.updateUser({
      password: parsed.data.password,
      nonce: nonce?.data,
    });
    if (error?.code === REAUTHENTICATION_NEEDED_CODE) {
      const { error: reauthenticationError } = await supabase.auth.reauthenticate();
      if (reauthenticationError) return feedback.fail(getAuthErrorMessage(reauthenticationError));
      setIsAwaitingCode(true);
      return feedback.succeed(accountSecurity.reauthenticationSent);
    }
    if (error) return feedback.fail(getAuthErrorMessage(error));
    setIsAwaitingCode(false);
    setFormKey((key) => key + 1);
    feedback.succeed(accountSecurity.changePasswordSuccess);
  }

  return (
    <form key={formKey} onSubmit={handleSubmit} noValidate className="space-y-4">
      {feedback.errorMessage && <Alert variant="error">{feedback.errorMessage}</Alert>}
      {feedback.successMessage && <Alert variant="success">{feedback.successMessage}</Alert>}
      <NewPasswordFields
        email={email}
        fieldErrors={feedback.fieldErrors}
        passwordLabel={auth.newPasswordLabel}
      />
      {isAwaitingCode && (
        <TextField
          name="nonce"
          label={accountSecurity.reauthenticationCodeLabel}
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          errors={feedback.fieldErrors.nonce}
        />
      )}
      <Button
        type="submit"
        disabled={feedback.isPending}
        aria-busy={feedback.isPending || undefined}
      >
        {feedback.isPending
          ? accountSecurity.changePasswordPending
          : accountSecurity.changePasswordSubmit}
      </Button>
    </form>
  );
}
