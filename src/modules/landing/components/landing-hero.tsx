import { getMessages } from "@/i18n";
import { DEFAULT_AUTHENTICATED_PATH, SIGNUP_PATH } from "@/modules/auth";
import { ButtonLink, Icon } from "@/shared/ui";
import { LANDING_SECTION_IDS } from "../constants";

// Puntos fijos de un gráfico ilustrativo: la vista previa no muestra datos de nadie.
const PREVIEW_CHART_POINTS = "0,70 40,62 80,66 120,48 160,52 200,34 240,38 280,20";

function HeroPreview() {
  const { landing } = getMessages();
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-md lg:mx-0">
      <div className="bg-primary/20 absolute -inset-10 rounded-full blur-3xl" />
      <div className="border-border bg-surface/90 relative rounded-3xl border p-5 shadow-2xl backdrop-blur">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">{landing.previewChartTitle}</p>
          <span className="text-muted border-border rounded-full border px-2 py-0.5 text-xs">
            {landing.previewLabel}
          </span>
        </div>
        <p className="mt-3 text-3xl font-bold">{landing.previewChartValue}</p>
        <svg viewBox="0 0 280 80" className="mt-4 h-28 w-full" preserveAspectRatio="none">
          <polyline
            points={`${PREVIEW_CHART_POINTS} 280,80 0,80`}
            className="fill-primary/15 stroke-none"
          />
          <polyline
            points={PREVIEW_CHART_POINTS}
            fill="none"
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
            className="stroke-primary"
          />
        </svg>
      </div>
      <div className="border-border bg-surface-raised relative -mt-6 ml-auto w-56 rounded-2xl border p-4 shadow-xl sm:-mr-6">
        <p className="text-muted text-xs">{landing.previewRoutineTitle}</p>
        <p className="mt-1 flex items-center gap-2 font-semibold">
          <span className="bg-primary text-primary-foreground inline-flex size-6 items-center justify-center rounded-full">
            <Icon name="check" className="size-4" />
          </span>
          {landing.previewRoutineName}
        </p>
      </div>
    </div>
  );
}

export function LandingHero({ isSignedIn }: { isSignedIn: boolean }) {
  const { landing } = getMessages();
  return (
    <section className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-10 pb-16 lg:grid-cols-2 lg:pt-16 lg:pb-24">
      <div>
        <h1 className="text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">
          {landing.heroTitleLead} <span className="text-primary">{landing.heroTitleHighlight}</span>
          {landing.heroTitleMiddle}{" "}
          <span className="text-primary">{landing.heroTitleHighlightEnd}</span>
        </h1>
        <p className="text-muted mt-5 max-w-xl text-lg">{landing.heroDescription}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={isSignedIn ? DEFAULT_AUTHENTICATED_PATH : SIGNUP_PATH}>
            {isSignedIn ? landing.goToApp : landing.signup}
            <Icon name="arrowRight" className="size-4" />
          </ButtonLink>
          <a
            href={`#${LANDING_SECTION_IDS.features}`}
            className="border-border hover:bg-surface-raised inline-flex min-h-11 items-center rounded-xl border px-4 py-2 text-sm font-semibold"
          >
            {landing.heroSecondaryAction}
          </a>
        </div>
      </div>
      <HeroPreview />
    </section>
  );
}
