import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { EMAIL_OTP_TYPES, EmailConfirmation, type EmailOtpType } from "@/modules/auth";
import { AuthPageHeading } from "../../auth-page-heading";

export const metadata: Metadata = { title: getMessages().auth.confirmEmailTitle };

function isEmailOtpType(value: unknown): value is EmailOtpType {
  return typeof value === "string" && (EMAIL_OTP_TYPES as readonly string[]).includes(value);
}

export default async function EmailConfirmationPage({ searchParams }: PageProps<"/auth/confirm">) {
  const { auth } = getMessages();
  const params = await searchParams;
  const tokenHash = typeof params.token_hash === "string" ? params.token_hash : undefined;
  return (
    <>
      <AuthPageHeading title={auth.confirmEmailTitle} />
      <EmailConfirmation
        tokenHash={tokenHash}
        type={isEmailOtpType(params.type) ? params.type : undefined}
      />
    </>
  );
}
