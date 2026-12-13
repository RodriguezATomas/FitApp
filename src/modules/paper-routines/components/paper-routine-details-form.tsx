"use client";

import { getMessages } from "@/i18n";
import {
  ButtonLink,
  FormErrorSummary,
  SubmitButton,
  TextField,
  useValidatedAction,
} from "@/shared/ui";
import { updatePaperRoutineAction } from "../actions/paper-routine.actions";
import { PAPER_ROUTINE_TITLE_MAX_LENGTH, ROUTINE_DATE_MAX, ROUTINE_DATE_MIN } from "../constants";
import { paperRoutineDetailsSchema } from "../paper-routines.schemas";
import type { PaperRoutine } from "../paper-routines.types";
import { paperRoutineDetailPath } from "../routes";

export function PaperRoutineDetailsForm({ paperRoutine }: { paperRoutine: PaperRoutine }) {
  const { common, paperRoutines } = getMessages();
  const { formRef, state, isPending, hasClientErrors, fieldErrors, handleInput, handleSubmit } =
    useValidatedAction({ action: updatePaperRoutineAction, schema: paperRoutineDetailsSchema });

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
      <input type="hidden" name="paperRoutineId" value={paperRoutine.id} />
      <TextField
        id="paper-routine-title"
        name="title"
        label={paperRoutines.titleLabel}
        hint={paperRoutines.titleHint}
        defaultValue={paperRoutine.title}
        maxLength={PAPER_ROUTINE_TITLE_MAX_LENGTH}
        autoComplete="off"
        required
        errors={fieldErrors.title}
      />
      <TextField
        id="paper-routine-date"
        name="routineDate"
        type="date"
        label={paperRoutines.dateLabel}
        hint={paperRoutines.dateHint}
        defaultValue={paperRoutine.routineDate}
        min={ROUTINE_DATE_MIN}
        max={ROUTINE_DATE_MAX}
        required
        errors={fieldErrors.routineDate}
      />
      <div className="flex flex-wrap gap-2">
        <SubmitButton isPending={isPending} pendingLabel={paperRoutines.saving}>
          {paperRoutines.saveChanges}
        </SubmitButton>
        <ButtonLink href={paperRoutineDetailPath(paperRoutine.id)} variant="secondary">
          {common.cancel}
        </ButtonLink>
      </div>
    </form>
  );
}
