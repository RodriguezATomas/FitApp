"use client";

import { useActionState, useEffect, useRef } from "react";
import { getMessages } from "@/i18n";
import { INITIAL_ACTION_STATE } from "@/shared/lib/action-state";
import { Alert, Button } from "@/shared/ui";
import { moveRoutineItemAction } from "../actions/routine.actions";
import type { MoveDirection } from "../routines.types";

interface RoutineItemMoveControlsProps {
  routineId: string;
  itemId: string;
  exerciseName: string;
  isFirst: boolean;
  isLast: boolean;
}

export function RoutineItemMoveControls({
  routineId,
  itemId,
  exerciseName,
  isFirst,
  isLast,
}: RoutineItemMoveControlsProps) {
  const { common, routines } = getMessages();
  const [state, formAction, isPending] = useActionState(
    moveRoutineItemAction,
    INITIAL_ACTION_STATE,
  );
  const lastDirection = useRef<MoveDirection | null>(null);
  const upButton = useRef<HTMLButtonElement>(null);
  const downButton = useRef<HTMLButtonElement>(null);

  // Al moverse, el elemento cambia de lugar en el DOM y pierde el foco; se devuelve al botón usado.
  useEffect(() => {
    if (state.status !== "success" || !lastDirection.current) return;
    const preferred = lastDirection.current === "up" ? upButton.current : downButton.current;
    const fallback = lastDirection.current === "up" ? downButton.current : upButton.current;
    (preferred && !preferred.disabled ? preferred : fallback)?.focus();
  }, [state]);

  return (
    <form action={formAction} className="flex flex-col items-end gap-2">
      <input type="hidden" name="routineId" value={routineId} />
      <input type="hidden" name="itemId" value={itemId} />
      <div className="flex gap-2">
        <Button
          ref={upButton}
          type="submit"
          name="direction"
          value="up"
          variant="secondary"
          disabled={isFirst || isPending}
          aria-label={routines.moveItemUp(exerciseName)}
          onClick={() => (lastDirection.current = "up")}
        >
          <span aria-hidden="true">↑</span>
          <span className="sr-only sm:not-sr-only">{common.moveUp}</span>
        </Button>
        <Button
          ref={downButton}
          type="submit"
          name="direction"
          value="down"
          variant="secondary"
          disabled={isLast || isPending}
          aria-label={routines.moveItemDown(exerciseName)}
          onClick={() => (lastDirection.current = "down")}
        >
          <span aria-hidden="true">↓</span>
          <span className="sr-only sm:not-sr-only">{common.moveDown}</span>
        </Button>
      </div>
      {state.status === "error" && state.message && <Alert variant="error">{state.message}</Alert>}
    </form>
  );
}
