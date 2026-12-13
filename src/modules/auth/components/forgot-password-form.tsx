"use client";

import type { FormEvent } from "react";
import { getMessages } from "@/i18n";
import { formDataToRecord, parseFormValues } from "@/shared/lib/form-validation";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import { Alert, Button, TextField, useFormFeedback } from "@/shared/ui";
import { getAuthErrorMessage } from "../auth-errors";
import { forgotPasswordSchema } from "../auth.schemas";
import { EMAIL_MAX_LENGTH, LOGIN_PATH } from "../constants";
import { AuthFormFooter } from "./auth-form-footer";
import { useCaptcha } from "./captcha";

const RATE_LIMIT_ERROR_CODES = [
  "over_email_send_rate_limit",
  "over_request_rate_limit",
  "captcha_failed",
];

export function ForgotPasswordForm() {
  const { auth, common } = getMessages();
  const feedback = useFormFeedback();
  const captcha = useCaptcha();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseFormValues(
      forgotPasswordSchema,
      formDataToRecord(new FormData(event.currentTarget)),
    );
    if (!parsed.success) return feedback.fail(common.formHasErrors, parsed.fieldErrors);
    if (!captcha.isReady) return feedback.fail(auth.captchaRequired);

    feedback.start();
    const { error } = await getBrowserSupabaseClient().auth.resetPasswordForEmail(
      parsed.data.email,
      {
        captchaToken: captcha.token,
      },
    );
    captcha.reset();
    // Mismo mensaje exista o no la cuenta, para no revelar qué correos están registrados.
    if (error && RATE_LIMIT_ERROR_CODES.includes(error.code ?? "")) {
      return feedback.fail(getAuthErrorMessage(error));
    }
    feedback.succeed(auth.forgotPasswordSuccess);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {feedback.errorMessage && <Alert variant="error">{feedback.errorMessage}</Alert>}
      {feedback.successMessage && <Alert variant="success">{feedback.successMessage}</Alert>}
      <TextField
        name="email"
        type="email"
        label={auth.emailLabel}
        autoComplete="email"
        required
        maxLength={EMAIL_MAX_LENGTH}
        errors={feedback.fieldErrors.email}
      />
      {captcha.widget}
      <Button
        type="submit"
        className="w-full"
        disabled={feedback.isPending}
        aria-busy={feedback.isPending || undefined}
      >
        {feedback.isPending ? auth.forgotPasswordPending : auth.forgotPasswordSubmit}
      </Button>
      <AuthFormFooter text={auth.alreadyHaveAccount} linkLabel={auth.loginLink} href={LOGIN_PATH} />
    </form>
  );
}
