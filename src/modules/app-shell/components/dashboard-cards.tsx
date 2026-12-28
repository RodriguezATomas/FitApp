import Link from "next/link";
import { getMessages } from "@/i18n";
import { ASSISTANT_PATH } from "@/modules/assistant";
import { newEventPath } from "@/modules/calendar";
import { newPaperRoutinePath } from "@/modules/paper-routines";
import { PROGRESS_PATH } from "@/modules/progress";
import { newRoutinePath } from "@/modules/routines";
import { ButtonLink, Card, Icon, type IconName } from "@/shared/ui";

export function QuickActions() {
  const { appShell } = getMessages();
  const actions: { href: string; label: string; icon: IconName }[] = [
    { href: newRoutinePath(), label: appShell.quickNewRoutine, icon: "routines" },
    { href: PROGRESS_PATH, label: appShell.quickLogProgress, icon: "progress" },
    { href: newEventPath(), label: appShell.quickNewEvent, icon: "calendar" },
    { href: newPaperRoutinePath(), label: appShell.quickNewPaperRoutine, icon: "image" },
  ];
  return (
    <Card>
      <h2 className="text-lg font-semibold">{appShell.quickActionsTitle}</h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {actions.map((action) => (
          <li key={action.href}>
            <Link
              href={action.href}
              className="border-border hover:border-primary/50 hover:bg-surface-raised flex items-center gap-3 rounded-xl border p-3 text-sm font-medium transition-colors"
            >
              <span className="bg-primary-soft text-primary inline-flex size-8 items-center justify-center rounded-lg">
                <Icon name={action.icon} className="size-4" />
              </span>
              {action.label}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function AssistantPromo() {
  const { appShell } = getMessages();
  return (
    <section className="border-border bg-surface relative overflow-hidden rounded-2xl border p-6">
      <div
        aria-hidden="true"
        className="bg-primary/15 absolute -top-16 -right-16 size-56 rounded-full blur-3xl"
      />
      <div aria-hidden="true" className="text-primary/20 absolute right-4 bottom-4">
        <Icon name="sparkles" className="size-24" />
      </div>
      <div className="relative max-w-xs">
        <h2 className="text-xl font-bold">{appShell.assistantPromoTitle}</h2>
        <p className="text-muted mt-2 text-sm">{appShell.assistantPromoDescription}</p>
        <ButtonLink href={ASSISTANT_PATH} className="mt-4">
          {appShell.assistantPromoAction}
          <Icon name="arrowRight" className="size-4" />
        </ButtonLink>
      </div>
    </section>
  );
}
