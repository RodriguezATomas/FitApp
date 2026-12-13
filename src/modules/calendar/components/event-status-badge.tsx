import { getMessages } from "@/i18n";
import { classNames } from "@/shared/lib/class-names";
import { BADGE_CLASSES } from "@/shared/ui";
import type { CalendarEventStatus } from "../calendar.types";

const STATUS_CLASSES: Record<CalendarEventStatus, string> = {
  pending: "",
  done: "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100",
  cancelled: "text-muted line-through",
};

export function EventStatusBadge({ status }: { status: CalendarEventStatus }) {
  return (
    <span className={classNames(BADGE_CLASSES, STATUS_CLASSES[status])}>
      {getMessages().calendar.statusLabels[status]}
    </span>
  );
}
