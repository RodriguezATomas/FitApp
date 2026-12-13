import Link from "next/link";
import { getMessages } from "@/i18n";
import { BADGE_CLASSES } from "@/shared/ui";
import { exerciseDetailPath } from "../routes";
import type { Exercise } from "../routines.types";
import { DifficultyLabel, MuscleGroupList } from "./muscle-group-list";

export function ExerciseList({ exercises }: { exercises: Exercise[] }) {
  const { routines } = getMessages();
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {exercises.map((exercise) => (
        <li
          key={exercise.id}
          className="border-border bg-surface relative space-y-3 rounded-xl border p-4 shadow-sm"
        >
          <h2 className="text-lg font-semibold">
            <Link
              href={exerciseDetailPath(exercise.id)}
              className="after:absolute after:inset-0 after:rounded-xl hover:underline"
            >
              {exercise.name}
            </Link>
          </h2>
          <MuscleGroupList groups={exercise.muscleGroups} />
          <div className="flex flex-wrap items-center gap-3">
            <DifficultyLabel difficulty={exercise.difficulty} />
            {(exercise.videoPath || exercise.videoUrl) && (
              <span className={BADGE_CLASSES}>{routines.hasVideo}</span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
