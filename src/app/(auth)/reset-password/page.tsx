import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { RESET_PASSWORD_PATH, ResetPasswordForm } from "@/modules/auth";
import { requireUser } from "@/modules/auth/server";
import { AuthPageHeading } from "../auth-page-heading";

export const metadata: Metadata = { title: getMessages().auth.resetPasswordTitle };

export default async function ResetPasswordPage() {
  const { auth } = getMessages();
  const user = await requireUser(RESET_PASSWORD_PATH);
  return (
    <>
      <AuthPageHeading title={auth.resetPasswordTitle} />
      <ResetPasswordForm email={user.email} />
    </>
  );
}
