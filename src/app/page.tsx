import { getMessages } from "@/i18n";
import { DEFAULT_AUTHENTICATED_PATH, LOGIN_PATH, SIGNUP_PATH } from "@/modules/auth";
import { getCurrentUser } from "@/modules/auth/server";
import { ButtonLink } from "@/shared/ui";

export default async function LandingPage() {
  const { common, appShell } = getMessages();
  const user = await getCurrentUser();
  return (
    <main
      id="main-content"
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-16"
    >
      <p className="text-primary text-sm font-semibold tracking-wide uppercase">{common.appName}</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
        {common.landingHeadline}
      </h1>
      <p className="text-muted mt-4 max-w-prose text-lg">{common.landingDescription}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        {user ? (
          <ButtonLink href={DEFAULT_AUTHENTICATED_PATH}>{appShell.landingGoToApp}</ButtonLink>
        ) : (
          <>
            <ButtonLink href={SIGNUP_PATH}>{appShell.landingSignup}</ButtonLink>
            <ButtonLink href={LOGIN_PATH} variant="secondary">
              {appShell.landingLogin}
            </ButtonLink>
          </>
        )}
      </div>
    </main>
  );
}
