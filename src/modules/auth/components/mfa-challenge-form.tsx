"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { Factor } from "@supabase/supabase-js";
import { getMessages } from "@/i18n";
import { formDataToRecord, parseFormValues } from "@/shared/lib/form-validation";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import { Alert, Button, LoadingState, SelectField, TextField, useFormFeedback } from "@/shared/ui";
import { getAuthErrorMessage } from "../auth-errors";
import { totpCodeSchema } from "../auth.schemas";
import { TOTP_CODE_LENGTH } from "../constants";
import { SignOutButton } from "./sign-out-button";

export function MfaChallengeForm({ nextPath }: { nextPath: string }) {
  const { auth, common } = getMessages();
  const router = useRouter();
  const feedback = useFormFeedback();
  const [factors, setFactors] = useState<Factor[]>();

  useEffect(() => {
    getBrowserSupabaseClient()
      .auth.mfa.listFactors()
      .then(({ data, error }) => {
        if (error) feedback.fail(getAuthErrorMessage(error));
        setFactors(data?.totp ?? []);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo se cargan al montar
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = formDataToRecord(new FormData(event.currentTarget));
    const parsed = parseFormValues(totpCodeSchema, values);
    if (!parsed.success) return feedback.fail(common.formHasErrors, parsed.fieldErrors);
    const factorId = values.factorId || factors?.[0]?.id;
    if (!factorId) return feedback.fail(auth.errors.unknown);

    feedback.start();
    const { error } = await getBrowserSupabaseClient().auth.mfa.challengeAndVerify({
      factorId,
      code: parsed.data.code,
    });
    if (error) return feedback.fail(getAuthErrorMessage(error));
    router.replace(nextPath);
    router.refresh();
  }

  if (!factors) return <LoadingState label={common.loading} />;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {feedback.errorMessage && <Alert variant="error">{feedback.errorMessage}</Alert>}
      {factors.length > 1 && (
        <SelectField name="factorId" label={auth.mfaFactorLabel}>
          {factors.map((factor) => (
            <option key={factor.id} value={factor.id}>
              {factor.friendly_name ?? factor.id}
            </option>
          ))}
        </SelectField>
      )}
      <TextField
        name="code"
        label={auth.mfaCodeLabel}
        hint={auth.mfaCodeHint}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={TOTP_CODE_LENGTH}
        required
        autoFocus
        errors={feedback.fieldErrors.code}
      />
      <Button
        type="submit"
        className="w-full"
        disabled={feedback.isPending}
        aria-busy={feedback.isPending || undefined}
      >
        {feedback.isPending ? auth.mfaVerifyPending : auth.mfaVerifySubmit}
      </Button>
      <div className="flex justify-center">
        <SignOutButton variant="ghost" />
      </div>
    </form>
  );
}
