"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Factor } from "@supabase/supabase-js";
import { getMessages } from "@/i18n";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import { Alert, ConfirmButton, LoadingState } from "@/shared/ui";
import { getAuthErrorMessage } from "../auth-errors";
import { MFA_FACTOR_STATUS_VERIFIED } from "../constants";
import { MfaEnrollment } from "./mfa-enrollment";

export function MfaSettings() {
  const { accountSecurity, common } = getMessages();
  const router = useRouter();
  const [factors, setFactors] = useState<Factor[]>();
  const [loadError, setLoadError] = useState<string>();

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isActive = true;
    getBrowserSupabaseClient()
      .auth.mfa.listFactors()
      .then(({ data, error }) => {
        if (!isActive) return;
        if (error) return setLoadError(accountSecurity.mfaLoadError);
        setFactors(
          (data?.totp ?? []).filter((factor) => factor.status === MFA_FACTOR_STATUS_VERIFIED),
        );
      });
    return () => {
      isActive = false;
    };
  }, [reloadKey, accountSecurity.mfaLoadError]);

  const reloadFactors = () => setReloadKey((key) => key + 1);

  async function removeFactor(factorId: string): Promise<string | undefined> {
    const { error } = await getBrowserSupabaseClient().auth.mfa.unenroll({ factorId });
    if (error) return getAuthErrorMessage(error);
    reloadFactors();
    router.refresh();
    return undefined;
  }

  function handleEnrolled() {
    reloadFactors();
    router.refresh();
  }

  if (loadError) return <Alert variant="error">{loadError}</Alert>;
  if (!factors) return <LoadingState label={common.loading} />;

  const isEnabled = factors.length > 0;
  return (
    <div className="space-y-4">
      <p>
        <span className="font-medium">{accountSecurity.mfaTitle}: </span>
        <span className={isEnabled ? "text-primary font-semibold" : "text-danger font-semibold"}>
          {isEnabled ? accountSecurity.mfaEnabled : accountSecurity.mfaDisabled}
        </span>
      </p>
      <Alert variant={isEnabled ? "info" : "warning"}>
        {isEnabled ? accountSecurity.mfaBackupRecommendation : accountSecurity.mfaRecommendation}
      </Alert>
      {isEnabled && (
        <div>
          <h3 className="font-semibold">{accountSecurity.mfaDevicesTitle}</h3>
          <ul className="divide-border border-border mt-2 divide-y rounded-lg border">
            {factors.map((factor) => (
              <li key={factor.id} className="flex items-center justify-between gap-4 p-3">
                <span>{factor.friendly_name ?? factor.id}</span>
                <ConfirmButton
                  onConfirm={() => removeFactor(factor.id)}
                  triggerLabel={accountSecurity.mfaRemoveDevice}
                  title={accountSecurity.mfaRemoveDeviceTitle}
                  description={accountSecurity.mfaRemoveDeviceDescription}
                  confirmLabel={accountSecurity.mfaRemoveDevice}
                  pendingLabel={accountSecurity.mfaRemoveDevicePending}
                  cancelLabel={common.cancel}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
      <MfaEnrollment
        triggerLabel={isEnabled ? accountSecurity.mfaAddBackupDevice : accountSecurity.mfaAddDevice}
        onEnrolled={handleEnrolled}
      />
    </div>
  );
}
