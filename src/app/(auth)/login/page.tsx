import type { Metadata } from "next";
import { getMessages } from "@/i18n";
import { getSafeRedirectPath, LoginForm, NEXT_PATH_PARAM } from "@/modules/auth";
import { AuthPageHeading } from "../auth-page-heading";

export const metadata: Metadata = { title: getMessages().auth.loginTitle };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { auth } = getMessages();
  const nextValue = (await searchParams)[NEXT_PATH_PARAM];
  const nextPath = getSafeRedirectPath(typeof nextValue === "string" ? nextValue : undefined);
  return (
    <>
      <AuthPageHeading title={auth.loginTitle} description={auth.loginDescription} />
      <LoginForm nextPath={nextPath} />
    </>
  );
}
