import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { SignupForm } from "@/modules/auth";
import { AuthPageHeading } from "../auth-page-heading";

export const metadata: Metadata = { title: getMessages().auth.signupTitle };

export default function SignupPage() {
  const { auth } = getMessages();
  return (
    <>
      <AuthPageHeading title={auth.signupTitle} description={auth.signupDescription} />
      <SignupForm />
    </>
  );
}
