import Link from "next/link";
import { getMessages } from "@/i18n";
import { formatRoutineDate } from "../paper-routine-format";
import type { PaperRoutinePage } from "../paper-routines.types";
import { paperRoutineDetailPath, paperRoutinesPath } from "../routes";

const PAGINATION_LINK_CLASSES = "text-primary font-medium underline";

export function PaperRoutineGrid({ items, page, totalPages }: PaperRoutinePage) {
  const { paperRoutines } = getMessages();
  return (
    <div className="space-y-6">
      <ul
        aria-label={paperRoutines.listLabel}
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
      >
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={paperRoutineDetailPath(item.id)}
              className="border-border bg-surface hover:border-primary focus-visible:outline-primary block overflow-hidden rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <div className="bg-background relative aspect-[3/4]">
                {item.thumbnailUrl ? (
                  // Sin texto alternativo: el título del enlace ya describe la imagen.
                  // eslint-disable-next-line @next/next/no-img-element -- next/image agrega estilos en línea que la CSP bloquea.
                  <img
                    src={item.thumbnailUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-muted absolute inset-0 flex items-center justify-center p-3 text-center text-xs">
                    {paperRoutines.imageUnavailable}
                  </span>
                )}
              </div>
              <div className="space-y-0.5 p-3">
                <p className="line-clamp-2 font-medium break-words">{item.title}</p>
                <p className="text-muted text-sm">
                  <time dateTime={item.routineDate}>{formatRoutineDate(item.routineDate)}</time>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {totalPages > 1 && (
        <nav
          aria-label={paperRoutines.paginationLabel}
          className="flex flex-wrap items-center gap-4 text-sm"
        >
          {page > 1 && (
            <Link href={paperRoutinesPath(page - 1)} className={PAGINATION_LINK_CLASSES}>
              {paperRoutines.newerPage}
            </Link>
          )}
          <span className="text-muted" aria-current="page">
            {paperRoutines.pageStatus(page, totalPages)}
          </span>
          {page < totalPages && (
            <Link href={paperRoutinesPath(page + 1)} className={PAGINATION_LINK_CLASSES}>
              {paperRoutines.olderPage}
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
