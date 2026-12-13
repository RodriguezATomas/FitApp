"use client";

import { useState, type FormEvent } from "react";
import { getMessages } from "@/i18n";
import { formDataToRecord, parseFormValues } from "@/shared/lib/form-validation";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import { Alert, Button, TextField, useFormFeedback } from "@/shared/ui";
import { getAuthErrorMessage } from "../auth-errors";
import { mfaDeviceNameSchema, totpCodeSchema } from "../auth.schemas";
import { MFA_DEVICE_NAME_MAX_LENGTH, MFA_FACTOR_TYPE_TOTP, TOTP_CODE_LENGTH } from "../constants";

interface PendingEnrollment {
  factorId: string;
  qrCode: string;
  secret: string;
}

export function MfaEnrollment({
  triggerLabel,
  onEnrolled,
}: {
  triggerLabel: string;
  onEnrolled: () => void;
}) {
  const { auth, accountSecurity, common } = getMessages();
  const feedback = useFormFeedback();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [enrollment, setEnrollment] = useState<PendingEnrollment>();

  async function startEnrollment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const deviceName = mfaDeviceNameSchema.safeParse(
      formDataToRecord(new FormData(event.currentTarget)).deviceName,
    );
    if (!deviceName.success) {
      return feedback.fail(common.formHasErrors, {
        deviceName: deviceName.error.issues.map((i) => i.message),
      });
    }
    feedback.start();
    const { data, error } = await getBrowserSupabaseClient().auth.mfa.enroll({
      factorType: MFA_FACTOR_TYPE_TOTP,
      friendlyName: deviceName.data,
    });
    if (error || !data) return feedback.fail(getAuthErrorMessage(error));
    feedback.succeed();
    setEnrollment({ factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret });
  }

  async function confirmEnrollment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enrollment) return;
    const parsed = parseFormValues(
      totpCodeSchema,
      formDataToRecord(new FormData(event.currentTarget)),
    );
    if (!parsed.success) return feedback.fail(common.formHasErrors, parsed.fieldErrors);
    feedback.start();
    const { error } = await getBrowserSupabaseClient().auth.mfa.challengeAndVerify({
      factorId: enrollment.factorId,
      code: parsed.data.code,
    });
    if (error) return feedback.fail(getAuthErrorMessage(error));
    feedback.succeed(accountSecurity.mfaEnrollmentSuccess);
    setEnrollment(undefined);
    setIsFormOpen(false);
    onEnrolled();
  }

  async function cancelEnrollment() {
    if (enrollment)
      await getBrowserSupabaseClient().auth.mfa.unenroll({ factorId: enrollment.factorId });
    setEnrollment(undefined);
    setIsFormOpen(false);
  }

  if (!isFormOpen) {
    return (
      <div className="space-y-3">
        {feedback.successMessage && <Alert variant="success">{feedback.successMessage}</Alert>}
        <Button onClick={() => setIsFormOpen(true)}>{triggerLabel}</Button>
      </div>
    );
  }

  return (
    <div className="border-border space-y-4 rounded-lg border p-4">
      {feedback.errorMessage && <Alert variant="error">{feedback.errorMessage}</Alert>}
      {!enrollment ? (
        <form onSubmit={startEnrollment} noValidate className="space-y-4">
          <TextField
            name="deviceName"
            label={accountSecurity.mfaDeviceNameLabel}
            hint={accountSecurity.mfaDeviceNameHint}
            maxLength={MFA_DEVICE_NAME_MAX_LENGTH}
            required
            errors={feedback.fieldErrors.deviceName}
          />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={feedback.isPending}>
              {feedback.isPending ? accountSecurity.mfaAddDevicePending : common.confirm}
            </Button>
            <Button variant="secondary" onClick={cancelEnrollment}>
              {accountSecurity.mfaCancelEnrollment}
            </Button>
          </div>
        </form>
      ) : (
        <form onSubmit={confirmEnrollment} noValidate className="space-y-4">
          <p>{accountSecurity.mfaScanQr}</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- el QR llega como data URL SVG */}
          <img
            src={enrollment.qrCode}
            alt={accountSecurity.mfaQrAlt}
            className="size-48 rounded bg-white p-2"
          />
          <p className="text-muted text-sm">{accountSecurity.mfaManualSecret}</p>
          <code className="bg-background block rounded p-2 font-mono text-sm break-all">
            {enrollment.secret}
          </code>
          <TextField
            name="code"
            label={auth.mfaCodeLabel}
            hint={auth.mfaCodeHint}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={TOTP_CODE_LENGTH}
            required
            errors={feedback.fieldErrors.code}
          />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={feedback.isPending}>
              {feedback.isPending ? auth.mfaVerifyPending : accountSecurity.mfaConfirmEnrollment}
            </Button>
            <Button variant="secondary" onClick={cancelEnrollment}>
              {accountSecurity.mfaCancelEnrollment}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
