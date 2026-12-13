"use client";

import { useRouter } from "next/navigation";
import { getMessages } from "@/i18n";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import { Alert, Button, ButtonLink, useFormFeedback } from "@/shared/ui";
import { getAuthErrorMessage } from "../auth-errors";
import type { EmailOtpType } from "../auth.types";
import {
  DEFAULT_AUTHENTICATED_PATH,
  EMAIL_OTP_TYPE_RECOVERY,
  FORGOT_PASSWORD_PATH,
  LOGIN_PATH,
  RESET_PASSWORD_PATH,
} from "../constants";

// La verificación requiere un clic: así los escáneres de enlaces del correo no consumen el token.
export function EmailConfirmation({
  tokenHash,
  type,
}: {
  tokenHash?: string;
  type?: EmailOtpType;
}) {
  const { auth } = getMessages();
  const router = useRouter();
  const feedback = useFormFeedback();
  const isRecovery = type === EMAIL_OTP_TYPE_RECOVERY;

  if (!tokenHash || !type) {
    return (
      <div className="space-y-4">
        <Alert variant="error">{auth.confirmInvalidLink}</Alert>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={LOGIN_PATH}>{auth.loginLink}</ButtonLink>
          <ButtonLink href={FORGOT_PASSWORD_PATH} variant="secondary">
            {auth.forgotPasswordLink}
          </ButtonLink>
        </div>
      </div>
    );
  }

  async function confirm() {
    if (!tokenHash || !type) return;
    feedback.start();
    const { error } = await getBrowserSupabaseClient().auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (error) return feedback.fail(getAuthErrorMessage(error));
    router.replace(isRecovery ? RESET_PASSWORD_PATH : DEFAULT_AUTHENTICATED_PATH);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <p className="text-muted">
        {isRecovery ? auth.confirmRecoveryDescription : auth.confirmEmailDescription}
      </p>
      {feedback.errorMessage && <Alert variant="error">{feedback.errorMessage}</Alert>}
      <Button
        className="w-full"
        onClick={confirm}
        disabled={feedback.isPending}
        aria-busy={feedback.isPending || undefined}
      >
        {feedback.isPending ? auth.confirmPending : auth.confirmSubmit}
      </Button>
    </div>
  );
}
