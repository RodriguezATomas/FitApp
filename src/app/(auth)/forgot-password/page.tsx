import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { ForgotPasswordForm } from "@/modules/auth";
import { AuthPageHeading } from "../auth-page-heading";

export const metadata: Metadata = { title: getMessages().auth.forgotPasswordTitle };

export default function ForgotPasswordPage() {
  const { auth } = getMessages();
  return (
    <>
      <AuthPageHeading
        title={auth.forgotPasswordTitle}
        description={auth.forgotPasswordDescription}
      />
      <ForgotPasswordForm />
    </>
  );
}
