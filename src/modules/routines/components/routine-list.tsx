import Link from "next/link";
import { getMessages } from "@/i18n";
import { routineDetailPath } from "../routes";
import type { RoutineSummary } from "../routines.types";

export function RoutineList({ routines: routineSummaries }: { routines: RoutineSummary[] }) {
  const { routines } = getMessages();
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {routineSummaries.map((routine) => (
        <li
          key={routine.id}
          className="border-border bg-surface relative space-y-2 rounded-xl border p-4 shadow-sm"
        >
          <h2 className="text-lg font-semibold">
            <Link
              href={routineDetailPath(routine.id)}
              className="after:absolute after:inset-0 after:rounded-xl hover:underline"
            >
              {routine.name}
            </Link>
          </h2>
          <p className="text-muted text-sm">
            {routines.routineExerciseCount(routine.exerciseCount)}
          </p>
          {routine.description && <p className="line-clamp-3 text-sm">{routine.description}</p>}
        </li>
      ))}
    </ul>
  );
}
