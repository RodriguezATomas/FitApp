import { getMessages } from "@/i18n";
import { BADGE_CLASSES } from "@/shared/ui";
import type { ExerciseDifficulty, MuscleGroup } from "../routines.types";

export function MuscleGroupList({ groups }: { groups: readonly MuscleGroup[] }) {
  const { routines } = getMessages();
  if (groups.length === 0) return <p className="text-muted text-sm">{routines.noMuscleGroups}</p>;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label={routines.muscleGroupsLabel}>
      {groups.map((group) => (
        <li key={group} className={BADGE_CLASSES}>
          {routines.muscleGroupLabels[group]}
        </li>
      ))}
    </ul>
  );
}

export function DifficultyLabel({ difficulty }: { difficulty: ExerciseDifficulty | null }) {
  const { routines } = getMessages();
  if (!difficulty) return null;
  return (
    <span className="text-muted text-sm">
      {routines.difficultyLabel}: {routines.difficultyLabels[difficulty]}
    </span>
  );
}
