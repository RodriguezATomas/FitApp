import Link from "next/link";
import { classNames } from "@/shared/lib/class-names";
import { formatStatusSuffix, formatTime } from "../calendar-format";
import type { CalendarEvent } from "../calendar.types";
import { eventDetailPath } from "../routes";

// El estado se indica con texto y no solo con estilo, para lectores de pantalla y para quien no distingue colores.
export function EventLink({ event, timeZone }: { event: CalendarEvent; timeZone: string }) {
  const suffix = formatStatusSuffix(event.status);
  return (
    <Link
      href={eventDetailPath(event.id)}
      title={event.title}
      className={classNames(
        "hover:bg-surface-raised block truncate rounded px-1 py-0.5 text-xs",
        event.status === "cancelled" && "text-muted line-through",
      )}
    >
      {event.status === "done" && <span aria-hidden="true">✓ </span>}
      <span className="font-semibold">{formatTime(event.startsAt, timeZone)}</span> {event.title}
      {suffix && <span className="sr-only"> {suffix}</span>}
    </Link>
  );
}
