import Link from "next/link";
import { getMessages } from "@/i18n";
import { ButtonLink, ConfirmActionForm } from "@/shared/ui";
import { deleteExerciseLogAction } from "../actions/exercise-log.actions";
import { HISTORY_PAGE_SIZE } from "../constants";
import { formatLongDate, formatShortDateWithYear, formatWeight } from "../progress-format";
import type { ExerciseLog, ProgressFilters } from "../progress.types";
import { exerciseLogEditPath, progressPath } from "../routes";

const CELL_CLASSES = "px-3 py-3 align-top";
const PAGINATION_LINK_CLASSES = "text-primary font-medium underline";

interface ExerciseLogHistoryProps {
  logs: ExerciseLog[];
  filters: ProgressFilters;
  exerciseId: string;
}

function LogRow({ log }: { log: ExerciseLog }) {
  const { common, progress } = getMessages();
  const date = formatLongDate(log.performedOn);
  return (
    <tr className="border-border border-t">
      <th scope="row" className={`${CELL_CLASSES} font-medium whitespace-nowrap`}>
        <time dateTime={log.performedOn}>{formatShortDateWithYear(log.performedOn)}</time>
      </th>
      <td className={`${CELL_CLASSES} whitespace-nowrap tabular-nums`}>
        {log.weight === null ? progress.withoutWeight : formatWeight(log.weight, log.weightUnit)}
      </td>
      <td className={`${CELL_CLASSES} whitespace-nowrap tabular-nums`}>
        {progress.setsByRepetitions(log.sets, log.repetitions)}
      </td>
      <td className={`${CELL_CLASSES} text-muted min-w-40 break-words whitespace-pre-line`}>
        {log.notes}
      </td>
      <td className={CELL_CLASSES}>
        <div className="flex gap-2">
          <ButtonLink
            href={exerciseLogEditPath(log.id)}
            variant="secondary"
            aria-label={progress.editLogLabel(date)}
          >
            {progress.editLog}
          </ButtonLink>
          <ConfirmActionForm
            action={deleteExerciseLogAction}
            hiddenFields={{ logId: log.id }}
            triggerLabel={progress.deleteLog}
            triggerAccessibleLabel={progress.deleteLogLabel(date)}
            triggerVariant="secondary"
            title={progress.deleteLogTitle}
            description={progress.deleteLogDescription(date)}
            confirmLabel={progress.deleteLog}
            pendingLabel={progress.deletePending}
            cancelLabel={common.cancel}
          />
        </div>
      </td>
    </tr>
  );
}

export function ExerciseLogHistory({ logs, filters, exerciseId }: ExerciseLogHistoryProps) {
  const { common, progress } = getMessages();
  const totalPages = Math.max(1, Math.ceil(logs.length / HISTORY_PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const visibleLogs = logs.slice((page - 1) * HISTORY_PAGE_SIZE, page * HISTORY_PAGE_SIZE);
  const pagePath = (target: number) => progressPath({ ...filters, exerciseId, page: target });

  return (
    <div className="space-y-3">
      <div
        role="region"
        aria-labelledby="progress-history-title"
        tabIndex={0}
        className="border-border overflow-x-auto rounded-lg border"
      >
        <table className="w-full text-left text-sm">
          <thead className="bg-background text-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                {progress.dateColumn}
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                {progress.weightColumn}
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                {progress.setsRepetitionsColumn}
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                {progress.notesColumn}
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                {common.actions}
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleLogs.map((log) => (
              <LogRow key={log.id} log={log} />
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <nav
          aria-label={progress.paginationLabel}
          className="flex flex-wrap items-center gap-4 text-sm"
        >
          {page > 1 && (
            <Link href={pagePath(page - 1)} className={PAGINATION_LINK_CLASSES}>
              {progress.newerPage}
            </Link>
          )}
          <span className="text-muted" aria-current="page">
            {progress.pageStatus(page, totalPages)}
          </span>
          {page < totalPages && (
            <Link href={pagePath(page + 1)} className={PAGINATION_LINK_CLASSES}>
              {progress.olderPage}
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
