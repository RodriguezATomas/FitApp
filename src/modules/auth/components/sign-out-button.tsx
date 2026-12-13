"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getMessages } from "@/i18n";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import { Button, type ButtonVariant } from "@/shared/ui";
import { LOGIN_PATH } from "../constants";

export function SignOutButton({ variant = "secondary" }: { variant?: ButtonVariant }) {
  const { auth } = getMessages();
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function signOut() {
    setIsPending(true);
    await getBrowserSupabaseClient().auth.signOut({ scope: "local" });
    router.replace(LOGIN_PATH);
    router.refresh();
  }

  return (
    <Button
      variant={variant}
      onClick={signOut}
      disabled={isPending}
      aria-busy={isPending || undefined}
    >
      {isPending ? auth.signOutPending : auth.signOut}
    </Button>
  );
}
