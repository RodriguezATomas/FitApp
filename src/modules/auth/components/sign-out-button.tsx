"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getMessages } from "@/i18n";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import { Button, Icon, type ButtonVariant } from "@/shared/ui";
import { LOGIN_PATH } from "../constants";

export function SignOutButton({
  variant = "secondary",
  className,
}: {
  variant?: ButtonVariant;
  className?: string;
}) {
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
      className={className}
      onClick={signOut}
      disabled={isPending}
      aria-busy={isPending || undefined}
    >
      <Icon name="signOut" className="size-4" />
      {isPending ? auth.signOutPending : auth.signOut}
    </Button>
  );
}
