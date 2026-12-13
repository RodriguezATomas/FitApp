"use client";

import { useState, type FormEvent } from "react";
import { getMessages } from "@/i18n";
import { formDataToRecord, parseFormValues } from "@/shared/lib/form-validation";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import { Alert, Button, TextField, useFormFeedback } from "@/shared/ui";
import { getAuthErrorMessage } from "../auth-errors";
import { signupSchema } from "../auth.schemas";
import { EMAIL_MAX_LENGTH, LOGIN_PATH } from "../constants";
import { AuthFormFooter } from "./auth-form-footer";
import { useCaptcha } from "./captcha";
import { NewPasswordFields } from "./new-password-fields";

export function SignupForm() {
  const { auth, common } = getMessages();
  const feedback = useFormFeedback();
  const captcha = useCaptcha();
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseFormValues(
      signupSchema,
      formDataToRecord(new FormData(event.currentTarget)),
    );
    if (!parsed.success) return feedback.fail(common.formHasErrors, parsed.fieldErrors);
    if (!captcha.isReady) return feedback.fail(auth.captchaRequired);

    feedback.start();
    const { error } = await getBrowserSupabaseClient().auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        captchaToken: captcha.token,
        data: { time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone },
      },
    });
    captcha.reset();
    if (error) return feedback.fail(getAuthErrorMessage(error));
    feedback.succeed();
    setIsSubmitted(true);
  }

  if (isSubmitted) {
    return (
      <Alert variant="success" title={auth.signupSuccessTitle}>
        {auth.signupSuccessDescription}
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {feedback.errorMessage && <Alert variant="error">{feedback.errorMessage}</Alert>}
      <TextField
        name="email"
        type="email"
        label={auth.emailLabel}
        autoComplete="email"
        required
        maxLength={EMAIL_MAX_LENGTH}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        errors={feedback.fieldErrors.email}
      />
      <NewPasswordFields
        email={email}
        fieldErrors={feedback.fieldErrors}
        passwordLabel={auth.passwordLabel}
      />
      {captcha.widget}
      <Button
        type="submit"
        className="w-full"
        disabled={feedback.isPending}
        aria-busy={feedback.isPending || undefined}
      >
        {feedback.isPending ? auth.signupPending : auth.signupSubmit}
      </Button>
      <AuthFormFooter text={auth.alreadyHaveAccount} linkLabel={auth.loginLink} href={LOGIN_PATH} />
    </form>
  );
}
