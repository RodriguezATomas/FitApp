import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMessages } from "@/i18n";
import { getSafeRedirectPath, LOGIN_PATH, MfaChallengeForm, NEXT_PATH_PARAM } from "@/modules/auth";
import { getCurrentUser, needsMfaChallenge } from "@/modules/auth/server";
import { AuthPageHeading } from "../../auth-page-heading";

export const metadata: Metadata = { title: getMessages().auth.mfaChallengeTitle };

export default async function MfaChallengePage({ searchParams }: PageProps<"/login/mfa">) {
  const { auth } = getMessages();
  const nextValue = (await searchParams)[NEXT_PATH_PARAM];
  const nextPath = getSafeRedirectPath(typeof nextValue === "string" ? nextValue : undefined);
  if (!(await getCurrentUser())) redirect(LOGIN_PATH);
  if (!(await needsMfaChallenge())) redirect(nextPath);
  return (
    <>
      <AuthPageHeading title={auth.mfaChallengeTitle} description={auth.mfaChallengeDescription} />
      <MfaChallengeForm nextPath={nextPath} />
    </>
  );
}
