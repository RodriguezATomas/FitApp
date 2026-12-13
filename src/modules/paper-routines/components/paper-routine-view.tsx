import { getMessages } from "@/i18n";
import { Alert, ButtonLink, ConfirmActionForm } from "@/shared/ui";
import { deletePaperRoutineAction } from "../actions/paper-routine.actions";
import { formatFileSize, formatRoutineDate } from "../paper-routine-format";
import type { PaperRoutineWithUrls } from "../paper-routines.types";
import { paperRoutineEditPath } from "../routes";

export function PaperRoutineView({ paperRoutine }: { paperRoutine: PaperRoutineWithUrls }) {
  const { common, paperRoutines } = getMessages();
  const details = [
    {
      label: paperRoutines.detailDate,
      value: (
        <time dateTime={paperRoutine.routineDate}>
          {formatRoutineDate(paperRoutine.routineDate)}
        </time>
      ),
    },
    {
      label: paperRoutines.detailDimensions,
      value: paperRoutines.dimensions(paperRoutine.width, paperRoutine.height),
    },
    { label: paperRoutines.detailSize, value: formatFileSize(paperRoutine.sizeBytes) },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <figure className="border-border bg-background flex items-center justify-center overflow-hidden rounded-xl border p-2">
        {paperRoutine.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- next/image agrega estilos en línea que la CSP bloquea.
          <img
            src={paperRoutine.imageUrl}
            alt={paperRoutines.imageAlt(paperRoutine.title)}
            width={paperRoutine.width}
            height={paperRoutine.height}
            className="h-auto max-h-[75vh] w-auto max-w-full rounded-lg"
          />
        ) : (
          <Alert variant="warning">{paperRoutines.imageUnavailable}</Alert>
        )}
      </figure>
      <div className="space-y-6">
        <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-2">
          {details.map(({ label, value }) => (
            <div key={label} className="contents">
              <dt className="text-muted text-sm font-medium">{label}</dt>
              <dd className="break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-start gap-2">
          <ButtonLink href={paperRoutineEditPath(paperRoutine.id)}>{common.edit}</ButtonLink>
          {paperRoutine.imageUrl && (
            <ButtonLink
              href={paperRoutine.imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
            >
              {paperRoutines.openFullSize}
              <span className="sr-only"> {paperRoutines.opensInNewTab}</span>
            </ButtonLink>
          )}
          <ConfirmActionForm
            action={deletePaperRoutineAction}
            hiddenFields={{ paperRoutineId: paperRoutine.id }}
            triggerLabel={paperRoutines.deleteImage}
            title={paperRoutines.deleteTitle}
            description={paperRoutines.deleteDescription(paperRoutine.title)}
            confirmLabel={common.delete}
            pendingLabel={paperRoutines.deleting}
            cancelLabel={common.cancel}
          />
        </div>
      </div>
    </div>
  );
}
