import type { ReactNode } from "react";
import { getMessages } from "@/i18n";
import { classNames } from "@/shared/lib/class-names";
import { Icon, IconBadge } from "@/shared/ui";
import { LANDING_SECTION_IDS } from "../constants";

// Alturas fijas de barras decorativas para la maqueta del panel.
const MOCKUP_BAR_HEIGHTS = ["h-8", "h-12", "h-10", "h-16", "h-14", "h-20", "h-24"] as const;

function SectionHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-10 text-center">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {description && <p className="text-muted mt-3">{description}</p>}
    </div>
  );
}

function Section({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto w-full max-w-6xl scroll-mt-8 px-4 py-16">
      {children}
    </section>
  );
}

export function LandingFeatures() {
  const { landing } = getMessages();
  return (
    <Section id={LANDING_SECTION_IDS.features}>
      <SectionHeading title={landing.featuresTitle} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {landing.features.map((feature) => (
          <li
            key={feature.title}
            className="border-border bg-surface hover:border-primary/50 rounded-2xl border p-6 transition-colors"
          >
            <IconBadge name={feature.icon} />
            <h3 className="mt-4 font-semibold">{feature.title}</h3>
            <p className="text-muted mt-1 text-sm">{feature.description}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function DashboardMockup() {
  return (
    <div
      aria-hidden="true"
      className="border-border bg-background relative rounded-3xl border p-4 shadow-2xl"
    >
      <div className="flex gap-3">
        <div className="bg-surface hidden w-24 shrink-0 space-y-2 rounded-xl p-3 sm:block">
          <div className="bg-primary h-3 rounded" />
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="bg-surface-raised h-3 rounded" />
          ))}
        </div>
        <div className="flex-1 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((tile) => (
              <div key={tile} className="bg-surface space-y-2 rounded-xl p-3">
                <div className="bg-primary-soft size-5 rounded" />
                <div className="bg-surface-raised h-3 w-2/3 rounded" />
              </div>
            ))}
          </div>
          <div className="bg-surface flex h-32 items-end gap-2 rounded-xl p-3">
            {MOCKUP_BAR_HEIGHTS.map((height, index) => (
              <div
                key={index}
                className={classNames(
                  "flex-1 rounded-t",
                  height,
                  index === MOCKUP_BAR_HEIGHTS.length - 1 ? "bg-primary" : "bg-primary/40",
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function LandingHands() {
  const { landing } = getMessages();
  return (
    <Section>
      <div className="border-border bg-surface relative overflow-hidden rounded-3xl border p-8 sm:p-12">
        <div className="bg-primary/10 absolute -right-20 -bottom-20 size-80 rounded-full blur-3xl" />
        <div className="relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="bg-primary block h-1 w-12 rounded-full" />
            <h2 className="mt-5 text-3xl font-bold tracking-tight">{landing.handsTitle}</h2>
            <p className="text-muted mt-3">{landing.handsDescription}</p>
            <ul className="mt-6 space-y-3">
              {landing.handsPoints.map((point) => (
                <li key={point} className="flex items-center gap-3">
                  <span className="bg-primary text-primary-foreground inline-flex size-6 items-center justify-center rounded-full">
                    <Icon name="check" className="size-4" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <DashboardMockup />
        </div>
      </div>
    </Section>
  );
}

export function LandingSteps() {
  const { landing } = getMessages();
  return (
    <Section id={LANDING_SECTION_IDS.howItWorks}>
      <SectionHeading title={landing.howItWorksTitle} description={landing.howItWorksDescription} />
      <ol className="grid gap-4 md:grid-cols-3">
        {landing.steps.map((step, index) => (
          <li
            key={step.title}
            className={classNames(
              "bg-surface rounded-2xl border p-6",
              index === 1
                ? "border-primary shadow-primary/40 shadow-[0_0_40px_-12px]"
                : "border-border",
            )}
          >
            <p className="text-primary text-sm font-semibold">{landing.stepLabel(index + 1)}</p>
            <h3 className="mt-2 text-xl font-bold">{step.title}</h3>
            <p className="text-muted mt-2 text-sm">{step.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function LandingPrivacy() {
  const { landing } = getMessages();
  return (
    <Section id={LANDING_SECTION_IDS.privacy}>
      <SectionHeading title={landing.privacyTitle} description={landing.privacyDescription} />
      <ul className="grid gap-4 md:grid-cols-3">
        {landing.privacyPoints.map((point) => (
          <li key={point.title} className="border-border bg-surface rounded-2xl border p-6">
            <IconBadge name={point.icon} />
            <h3 className="mt-4 font-semibold">{point.title}</h3>
            <p className="text-muted mt-1 text-sm">{point.description}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
