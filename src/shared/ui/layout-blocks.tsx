import Link from "next/link";
import type { ReactNode } from "react";
import { classNames } from "@/shared/lib/class-names";
import { IconBadge, type IconName } from "./icons";
import { CARD_CLASSES } from "./styles";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        {description && <p className="text-muted mt-1">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={classNames(CARD_CLASSES, className)}>{children}</section>;
}

export function StatCard({
  icon,
  label,
  value,
  href,
  className,
}: {
  icon: IconName;
  label: string;
  value: string;
  href?: string;
  className?: string;
}) {
  const content = (
    <>
      <IconBadge name={icon} />
      <p className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{value}</p>
      <p className="text-muted mt-1 text-sm">{label}</p>
    </>
  );
  const classes = classNames(
    "border-border bg-surface block rounded-2xl border p-4 sm:p-5",
    className,
  );
  return href ? (
    <Link href={href} className={classNames(classes, "hover:border-primary/50 transition-colors")}>
      {content}
    </Link>
  ) : (
    <div className={classes}>{content}</div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="border-border bg-surface rounded-2xl border border-dashed p-10 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {description && <p className="text-muted mx-auto mt-1 max-w-prose">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
