import Link from "next/link";
import { getMessages } from "@/i18n";
import { DEFAULT_AUTHENTICATED_PATH, SIGNUP_PATH } from "@/modules/auth";
import { BrandLogo, ButtonLink, Icon } from "@/shared/ui";
import { LANDING_SECTION_IDS } from "../constants";

export function LandingCallToAction({ isSignedIn }: { isSignedIn: boolean }) {
  const { landing } = getMessages();
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-16">
      <div className="border-primary/30 bg-primary-soft flex flex-col items-start gap-6 rounded-3xl border p-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="bg-primary text-primary-foreground hidden size-14 items-center justify-center rounded-2xl sm:inline-flex">
            <Icon name="dumbbell" className="size-7" />
          </span>
          <div>
            <h2 className="text-2xl font-bold">{landing.ctaTitle}</h2>
            <p className="text-muted mt-1">{landing.ctaDescription}</p>
          </div>
        </div>
        <ButtonLink href={isSignedIn ? DEFAULT_AUTHENTICATED_PATH : SIGNUP_PATH}>
          {isSignedIn ? landing.goToApp : landing.signup}
          <Icon name="arrowRight" className="size-4" />
        </ButtonLink>
      </div>
    </section>
  );
}

export function LandingFooter() {
  const { common, landing } = getMessages();
  return (
    <footer className="border-border border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/" aria-label={common.appName}>
            <BrandLogo label={common.appName} />
          </Link>
          <p className="text-muted mt-2 text-sm">{landing.footerTagline}</p>
        </div>
        <ul className="text-muted flex flex-wrap gap-6 text-sm">
          <li>
            <a href={`#${LANDING_SECTION_IDS.features}`} className="hover:text-foreground">
              {landing.navFeatures}
            </a>
          </li>
          <li>
            <a href={`#${LANDING_SECTION_IDS.howItWorks}`} className="hover:text-foreground">
              {landing.navHowItWorks}
            </a>
          </li>
          <li>
            <a href={`#${LANDING_SECTION_IDS.privacy}`} className="hover:text-foreground">
              {landing.navPrivacy}
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
