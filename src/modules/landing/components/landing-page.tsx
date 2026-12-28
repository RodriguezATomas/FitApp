import { LandingCallToAction, LandingFooter } from "./landing-footer";
import { LandingHeader } from "./landing-header";
import { LandingHero } from "./landing-hero";
import { LandingFeatures, LandingHands, LandingPrivacy, LandingSteps } from "./landing-sections";

function HeroBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[44rem] overflow-hidden"
    >
      <div className="bg-primary/10 absolute -top-40 right-0 size-[36rem] rounded-full blur-3xl" />
      <div className="via-primary/70 absolute top-1/3 -right-1/4 h-px w-[80%] -rotate-[28deg] bg-linear-to-r from-transparent to-transparent" />
      <div className="via-primary/40 absolute top-1/2 -right-1/4 h-px w-[70%] -rotate-[28deg] bg-linear-to-r from-transparent to-transparent" />
    </div>
  );
}

export function LandingPage({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <div className="relative flex flex-1 flex-col overflow-x-clip">
      <HeroBackdrop />
      <LandingHeader isSignedIn={isSignedIn} />
      <main id="main-content" className="relative flex-1">
        <LandingHero isSignedIn={isSignedIn} />
        <LandingFeatures />
        <LandingHands />
        <LandingSteps />
        <LandingPrivacy />
        <LandingCallToAction isSignedIn={isSignedIn} />
      </main>
      <LandingFooter />
    </div>
  );
}
