"use client";

import { useRouter } from "next/navigation";
import { getMessages } from "@/i18n";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import { ConfirmButton } from "@/shared/ui";
import { getAuthErrorMessage } from "../auth-errors";
import { LOGIN_PATH } from "../constants";

export function SessionControls() {
  const { accountSecurity, common } = getMessages();
  const router = useRouter();

  async function signOutEverywhere(): Promise<string | undefined> {
    const { error } = await getBrowserSupabaseClient().auth.signOut({ scope: "global" });
    if (error) return getAuthErrorMessage(error);
    router.replace(LOGIN_PATH);
    router.refresh();
    return undefined;
  }

  return (
    <div className="space-y-3">
      <p className="text-muted">{accountSecurity.sessionsDescription}</p>
      <ConfirmButton
        onConfirm={signOutEverywhere}
        triggerLabel={accountSecurity.signOutEverywhere}
        title={accountSecurity.signOutEverywhereTitle}
        description={accountSecurity.signOutEverywhereDescription}
        confirmLabel={accountSecurity.signOutEverywhere}
        pendingLabel={common.loading}
        cancelLabel={common.cancel}
      />
    </div>
  );
}
