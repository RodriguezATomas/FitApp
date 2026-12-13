"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getMessages } from "@/i18n";
import { formDataToRecord, parseFormValues } from "@/shared/lib/form-validation";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import { Alert, Button, PasswordField, TextField, useFormFeedback } from "@/shared/ui";
import { getAuthErrorMessage } from "../auth-errors";
import { loginSchema } from "../auth.schemas";
import {
  ASSURANCE_LEVEL_MFA,
  EMAIL_MAX_LENGTH,
  FORGOT_PASSWORD_PATH,
  MFA_CHALLENGE_PATH,
  NEXT_PATH_PARAM,
  PASSWORD_MAX_LENGTH,
  SIGNUP_PATH,
} from "../constants";
import { AuthFormFooter } from "./auth-form-footer";
import { useCaptcha } from "./captcha";

const EMAIL_NOT_CONFIRMED_CODE = "email_not_confirmed";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const { auth, common } = getMessages();
  const router = useRouter();
  const feedback = useFormFeedback();
  const captcha = useCaptcha();
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string>();
  const [resendMessage, setResendMessage] = useState<string>();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseFormValues(
      loginSchema,
      formDataToRecord(new FormData(event.currentTarget)),
    );
    if (!parsed.success) return feedback.fail(common.formHasErrors, parsed.fieldErrors);
    if (!captcha.isReady) return feedback.fail(auth.captchaRequired);

    feedback.start();
    setUnconfirmedEmail(undefined);
    const supabase = getBrowserSupabaseClient();
    const { error } = await supabase.auth.signInWithPassword({
      ...parsed.data,
      options: { captchaToken: captcha.token },
    });
    captcha.reset();
    if (error) {
      if (error.code === EMAIL_NOT_CONFIRMED_CODE) setUnconfirmedEmail(parsed.data.email);
      return feedback.fail(getAuthErrorMessage(error));
    }

    const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    const requiresMfa =
      data?.nextLevel === ASSURANCE_LEVEL_MFA && data.currentLevel !== ASSURANCE_LEVEL_MFA;
    router.replace(
      requiresMfa
        ? `${MFA_CHALLENGE_PATH}?${NEXT_PATH_PARAM}=${encodeURIComponent(nextPath)}`
        : nextPath,
    );
    router.refresh();
  }

  async function resendConfirmation() {
    if (!unconfirmedEmail) return;
    const { error } = await getBrowserSupabaseClient().auth.resend({
      type: "signup",
      email: unconfirmedEmail,
      options: { captchaToken: captcha.token },
    });
    captcha.reset();
    setResendMessage(error ? getAuthErrorMessage(error) : auth.resendConfirmationDone);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {feedback.errorMessage && <Alert variant="error">{feedback.errorMessage}</Alert>}
      {unconfirmedEmail && (
        <div className="space-y-2">
          <Button variant="secondary" onClick={resendConfirmation}>
            {auth.resendConfirmation}
          </Button>
          {resendMessage && <Alert>{resendMessage}</Alert>}
        </div>
      )}
      <TextField
        name="email"
        type="email"
        label={auth.emailLabel}
        autoComplete="email"
        required
        maxLength={EMAIL_MAX_LENGTH}
        errors={feedback.fieldErrors.email}
      />
      <PasswordField
        name="password"
        label={auth.passwordLabel}
        autoComplete="current-password"
        required
        maxLength={PASSWORD_MAX_LENGTH}
        errors={feedback.fieldErrors.password}
        showLabel={auth.showPassword}
        hideLabel={auth.hidePassword}
      />
      {captcha.widget}
      <Button
        type="submit"
        className="w-full"
        disabled={feedback.isPending}
        aria-busy={feedback.isPending || undefined}
      >
        {feedback.isPending ? auth.loginPending : auth.loginSubmit}
      </Button>
      <p className="text-center text-sm">
        <Link
          href={FORGOT_PASSWORD_PATH}
          className="text-primary underline-offset-2 hover:underline"
        >
          {auth.forgotPasswordLink}
        </Link>
      </p>
      <AuthFormFooter
        text={auth.noAccountYet}
        linkLabel={auth.createAccountLink}
        href={SIGNUP_PATH}
      />
    </form>
  );
}
