import Link from "next/link";
import { getMessages } from "@/i18n";
import { BrandLogo } from "@/shared/ui";
import { LANDING_SECTION_IDS } from "../constants";
import { LandingAccountLinks } from "./landing-actions";

export function LandingHeader({ isSignedIn }: { isSignedIn: boolean }) {
  const { common, landing } = getMessages();
  const sections = [
    { id: LANDING_SECTION_IDS.features, label: landing.navFeatures },
    { id: LANDING_SECTION_IDS.howItWorks, label: landing.navHowItWorks },
    { id: LANDING_SECTION_IDS.privacy, label: landing.navPrivacy },
  ];
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-5">
      <Link href="/" aria-label={common.appName}>
        <BrandLogo label={common.appName} />
      </Link>
      <nav aria-label={landing.navigationLabel} className="hidden md:block">
        <ul className="flex gap-6 text-sm">
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="text-muted hover:text-foreground">
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center gap-2">
        <LandingAccountLinks isSignedIn={isSignedIn} />
      </div>
    </header>
  );
}
