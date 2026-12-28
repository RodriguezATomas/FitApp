import { getMessages } from "@/i18n";
import { DEFAULT_AUTHENTICATED_PATH, LOGIN_PATH, SIGNUP_PATH } from "@/modules/auth";
import { ButtonLink, Icon } from "@/shared/ui";

export function LandingAccountLinks({ isSignedIn }: { isSignedIn: boolean }) {
  const { landing } = getMessages();
  if (isSignedIn) {
    return (
      <ButtonLink href={DEFAULT_AUTHENTICATED_PATH}>
        {landing.goToApp}
        <Icon name="arrowRight" className="size-4" />
      </ButtonLink>
    );
  }
  return (
    <>
      <ButtonLink href={LOGIN_PATH} variant="ghost">
        {landing.login}
      </ButtonLink>
      <ButtonLink href={SIGNUP_PATH}>
        {landing.signup}
        <Icon name="arrowRight" className="size-4" />
      </ButtonLink>
    </>
  );
}
