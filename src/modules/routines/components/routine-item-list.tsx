import Link from "next/link";
import { getMessages } from "@/i18n";
import { ConfirmActionForm } from "@/shared/ui";
import { removeRoutineItemAction } from "../actions/routine.actions";
import { formatRestDuration } from "../duration-format";
import { exerciseDetailPath } from "../routes";
import type { RoutineItem } from "../routines.types";
import { DifficultyLabel, MuscleGroupList } from "./muscle-group-list";
import { RoutineItemEditor } from "./routine-item-editor";
import { RoutineItemMoveControls } from "./routine-item-move-controls";

function ItemPrescription({ item }: { item: RoutineItem }) {
  const { routines } = getMessages();
  const parts = [
    item.sets !== null && routines.itemSetsValue(item.sets),
    item.repetitions !== null && routines.itemRepetitionsValue(item.repetitions),
    item.restSeconds !== null && routines.itemRestValue(formatRestDuration(item.restSeconds)),
  ].filter((part): part is string => Boolean(part));
  if (parts.length === 0) return null;
  return <p className="font-medium">{parts.join(" · ")}</p>;
}

export function RoutineItemList({ routineId, items }: { routineId: string; items: RoutineItem[] }) {
  const { common, routines } = getMessages();
  return (
    <ol className="space-y-4">
      {items.map((item, index) => (
        <li key={item.id} className="border-border bg-surface rounded-xl border p-4 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <p className="text-muted text-sm">{routines.itemPosition(index + 1, items.length)}</p>
              <h3 className="text-lg font-semibold">
                <Link href={exerciseDetailPath(item.exercise.id)} className="hover:underline">
                  {item.exercise.name}
                </Link>
              </h3>
              <ItemPrescription item={item} />
              <MuscleGroupList groups={item.exercise.muscleGroups} />
              <DifficultyLabel difficulty={item.exercise.difficulty} />
              {item.notes && <p className="text-muted text-sm whitespace-pre-line">{item.notes}</p>}
            </div>
            <RoutineItemMoveControls
              routineId={routineId}
              itemId={item.id}
              exerciseName={item.exercise.name}
              isFirst={index === 0}
              isLast={index === items.length - 1}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-start gap-2">
            <RoutineItemEditor routineId={routineId} item={item} />
            <ConfirmActionForm
              action={removeRoutineItemAction}
              hiddenFields={{ routineId, itemId: item.id }}
              triggerLabel={routines.removeItem}
              triggerVariant="secondary"
              title={routines.removeItemTitle}
              description={routines.removeItemDescription}
              confirmLabel={routines.removeItem}
              pendingLabel={routines.removePending}
              cancelLabel={common.cancel}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
