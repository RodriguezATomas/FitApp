"use client";

import Link from "next/link";
import { getMessages } from "@/i18n";
import {
  Alert,
  FormErrorSummary,
  SelectField,
  SubmitButton,
  useValidatedAction,
} from "@/shared/ui";
import { addRoutineItemAction } from "../actions/routine.actions";
import { newExercisePath } from "../routes";
import { newRoutineItemSchema } from "../routines.schemas";
import type { ExerciseOption } from "../routines.types";
import { RoutineItemFields } from "./routine-item-fields";

const ID_PREFIX = "add-item";

interface AddRoutineItemFormProps {
  routineId: string;
  exercises: ExerciseOption[];
  preselectedExerciseId?: string;
}

export function AddRoutineItemForm({
  routineId,
  exercises,
  preselectedExerciseId,
}: AddRoutineItemFormProps) {
  const { common, routines } = getMessages();
  const { formRef, state, isPending, hasClientErrors, fieldErrors, handleInput, handleSubmit } =
    useValidatedAction({
      action: addRoutineItemAction,
      schema: newRoutineItemSchema,
      resetOnSuccess: true,
    });
  const createExerciseLink = (
    <Link href={newExercisePath(routineId)} className="text-primary font-semibold underline">
      {routines.createExerciseForRoutine}
    </Link>
  );

  if (exercises.length === 0) {
    return (
      <Alert variant="info">
        <p>{routines.addItemNoExercises}</p>
        <p className="mt-2">{createExerciseLink}</p>
      </Alert>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onInput={handleInput}
      noValidate
      className="space-y-4"
    >
      <FormErrorSummary
        state={state}
        hasClientErrors={hasClientErrors}
        clientErrorMessage={common.formHasErrors}
      />
      <input type="hidden" name="routineId" value={routineId} />
      <SelectField
        id={`${ID_PREFIX}-exercise`}
        name="exerciseId"
        label={routines.itemExerciseLabel}
        defaultValue={preselectedExerciseId ?? ""}
        required
        errors={fieldErrors.exerciseId}
      >
        <option value="" disabled>
          {routines.itemExercisePlaceholder}
        </option>
        {exercises.map((exercise) => (
          <option key={exercise.id} value={exercise.id}>
            {exercise.name}
          </option>
        ))}
      </SelectField>
      <p className="text-sm">{createExerciseLink}</p>
      <RoutineItemFields idPrefix={ID_PREFIX} fieldErrors={fieldErrors} />
      <div className="flex justify-end">
        <SubmitButton isPending={isPending} pendingLabel={common.saving}>
          {routines.addItemSubmit}
        </SubmitButton>
      </div>
    </form>
  );
}
