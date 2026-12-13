"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getMessages } from "@/i18n";
import { LOGIN_PATH, NEXT_PATH_PARAM } from "@/modules/auth";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import { Button } from "@/shared/ui";
import { ACCOUNT_DATA_PATH } from "../constants";

export function ReauthenticateButton() {
  const { accountDeletion } = getMessages();
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function reauthenticate() {
    setIsPending(true);
    await getBrowserSupabaseClient().auth.signOut({ scope: "local" });
    const nextQuery = new URLSearchParams({ [NEXT_PATH_PARAM]: ACCOUNT_DATA_PATH });
    router.replace(`${LOGIN_PATH}?${nextQuery}`);
    router.refresh();
  }

  return (
    <Button
      variant="secondary"
      onClick={reauthenticate}
      disabled={isPending}
      aria-busy={isPending || undefined}
    >
      {isPending ? accountDeletion.reauthenticatePending : accountDeletion.reauthenticate}
    </Button>
  );
}
