"use client";

import { getMessages } from "@/i18n";
import {
  ButtonLink,
  FormErrorSummary,
  SubmitButton,
  TextAreaField,
  TextField,
  useValidatedAction,
} from "@/shared/ui";
import { createRoutineAction, updateRoutineAction } from "../actions/routine.actions";
import { NAME_MAX_LENGTH, ROUTINE_DESCRIPTION_MAX_LENGTH, ROUTINES_PATH } from "../constants";
import { routineDetailPath } from "../routes";
import { routineInputSchema } from "../routines.schemas";

interface RoutineFormProps {
  routine?: { id: string; name: string; description: string | null };
}

export function RoutineForm({ routine }: RoutineFormProps) {
  const { common, routines } = getMessages();
  const { formRef, state, isPending, hasClientErrors, fieldErrors, handleSubmit } =
    useValidatedAction({
      action: routine ? updateRoutineAction : createRoutineAction,
      schema: routineInputSchema,
    });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormErrorSummary
        state={state}
        hasClientErrors={hasClientErrors}
        clientErrorMessage={common.formHasErrors}
      />
      {routine && <input type="hidden" name="routineId" value={routine.id} />}
      <TextField
        name="name"
        label={routines.routineNameLabel}
        hint={routines.routineNameHint}
        defaultValue={routine?.name}
        maxLength={NAME_MAX_LENGTH}
        required
        autoComplete="off"
        errors={fieldErrors.name}
      />
      <TextAreaField
        name="description"
        label={routines.routineDescriptionLabel}
        optionalLabel={common.optional}
        defaultValue={routine?.description ?? ""}
        maxLength={ROUTINE_DESCRIPTION_MAX_LENGTH}
        errors={fieldErrors.description}
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <ButtonLink
          href={routine ? routineDetailPath(routine.id) : ROUTINES_PATH}
          variant="secondary"
        >
          {common.cancel}
        </ButtonLink>
        <SubmitButton isPending={isPending} pendingLabel={common.saving}>
          {routine ? routines.saveRoutineSubmit : routines.createRoutineSubmit}
        </SubmitButton>
      </div>
    </form>
  );
}
