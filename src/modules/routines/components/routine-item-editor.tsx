"use client";

import { useId, useState } from "react";
import { getMessages } from "@/i18n";
import { Button, FormErrorSummary, SubmitButton, useValidatedAction } from "@/shared/ui";
import { updateRoutineItemAction } from "../actions/routine.actions";
import { routineItemValuesSchema } from "../routines.schemas";
import type { RoutineItem } from "../routines.types";
import { RoutineItemFields } from "./routine-item-fields";

export function RoutineItemEditor({ routineId, item }: { routineId: string; item: RoutineItem }) {
  const { common, routines } = getMessages();
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const { formRef, state, isPending, hasClientErrors, fieldErrors, handleSubmit } =
    useValidatedAction({ action: updateRoutineItemAction, schema: routineItemValuesSchema });

  return (
    <div>
      <Button
        variant="secondary"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((current) => !current)}
      >
        {isOpen ? common.close : routines.editItem}
      </Button>
      <div id={panelId} hidden={!isOpen} className="mt-4">
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          aria-label={routines.editItemTitle(item.exercise.name)}
          className="space-y-4"
        >
          <FormErrorSummary
            state={state}
            hasClientErrors={hasClientErrors}
            clientErrorMessage={common.formHasErrors}
          />
          <input type="hidden" name="routineId" value={routineId} />
          <input type="hidden" name="itemId" value={item.id} />
          <RoutineItemFields idPrefix={`item-${item.id}`} item={item} fieldErrors={fieldErrors} />
          <div className="flex justify-end">
            <SubmitButton isPending={isPending} pendingLabel={common.saving}>
              {routines.saveItemSubmit}
            </SubmitButton>
          </div>
        </form>
      </div>
    </div>
  );
}
