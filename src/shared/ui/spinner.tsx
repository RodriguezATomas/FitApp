import { classNames } from "@/shared/lib/class-names";

export function Spinner({ label, className }: { label: string; className?: string }) {
  return (
    <span role="status" className={classNames("inline-flex items-center gap-2", className)}>
      <span
        aria-hidden="true"
        className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function LoadingState({ label }: { label: string }) {
  return (
    <div className="text-muted flex min-h-40 items-center justify-center gap-3">
      <Spinner label={label} />
      <span aria-hidden="true">{label}</span>
    </div>
  );
}
