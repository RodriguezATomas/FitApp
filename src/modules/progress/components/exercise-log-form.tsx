"use client";

import { useMemo } from "react";
import { getMessages } from "@/i18n";
import type { ExerciseOption } from "@/modules/routines";
import {
  ButtonLink,
  FormErrorSummary,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
  useValidatedAction,
} from "@/shared/ui";
import { createExerciseLogAction, updateExerciseLogAction } from "../actions/exercise-log.actions";
import {
  LOG_NOTES_MAX_LENGTH,
  PERFORMED_ON_MIN,
  REPETITIONS_MAX,
  REPETITIONS_MIN,
  SETS_MAX,
  SETS_MIN,
  WEIGHT_UNITS,
} from "../constants";
import { createExerciseLogValuesSchema, createNewExerciseLogSchema } from "../progress.schemas";
import type { ExerciseLog, WeightUnit } from "../progress.types";

type ExerciseLogFormProps = { today: string } & (
  | {
      mode: "create";
      exercises: ExerciseOption[];
      defaultExerciseId: string;
      defaultUnit: WeightUnit;
    }
  | { mode: "edit"; log: ExerciseLog; cancelHref: string }
);

export function ExerciseLogForm(props: ExerciseLogFormProps) {
  const { common, progress } = getMessages();
  const { mode, today } = props;
  const log = mode === "edit" ? props.log : undefined;
  const schema = useMemo(
    () =>
      mode === "create" ? createNewExerciseLogSchema(today) : createExerciseLogValuesSchema(today),
    [mode, today],
  );
  const { formRef, state, isPending, hasClientErrors, fieldErrors, handleInput, handleSubmit } =
    useValidatedAction({
      action: mode === "create" ? createExerciseLogAction : updateExerciseLogAction,
      schema,
      resetOnSuccess: mode === "create",
    });

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onInput={handleInput}
      noValidate
      className="@container space-y-4"
    >
      <FormErrorSummary
        state={state}
        hasClientErrors={hasClientErrors}
        clientErrorMessage={common.formHasErrors}
      />
      {log && <input type="hidden" name="logId" value={log.id} />}
      {props.mode === "create" && (
        <SelectField
          id="log-exercise"
          name="exerciseId"
          label={progress.exerciseLabel}
          defaultValue={props.defaultExerciseId}
          required
          errors={fieldErrors.exerciseId}
        >
          <option value="">{progress.chooseExercise}</option>
          {props.exercises.map((exercise) => (
            <option key={exercise.id} value={exercise.id}>
              {exercise.name}
            </option>
          ))}
        </SelectField>
      )}
      <TextField
        id="log-performed-on"
        name="performedOn"
        type="date"
        label={progress.performedOnLabel}
        defaultValue={log?.performedOn ?? today}
        min={PERFORMED_ON_MIN}
        max={today}
        required
        errors={fieldErrors.performedOn}
      />
      <div className="grid gap-4 @sm:grid-cols-2">
        <TextField
          id="log-weight"
          name="weight"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          label={progress.weightLabel}
          optionalLabel={common.optional}
          hint={progress.weightHint}
          defaultValue={log?.weight ?? ""}
          errors={fieldErrors.weight}
        />
        <SelectField
          id="log-weight-unit"
          name="weightUnit"
          label={progress.weightUnitLabel}
          defaultValue={
            log?.weightUnit ?? (props.mode === "create" ? props.defaultUnit : undefined)
          }
          errors={fieldErrors.weightUnit}
        >
          {WEIGHT_UNITS.map((unit) => (
            <option key={unit} value={unit}>
              {progress.weightUnitLabels[unit]}
            </option>
          ))}
        </SelectField>
        <TextField
          id="log-sets"
          name="sets"
          type="number"
          inputMode="numeric"
          step={1}
          min={SETS_MIN}
          max={SETS_MAX}
          label={progress.setsLabel}
          defaultValue={log?.sets}
          required
          errors={fieldErrors.sets}
        />
        <TextField
          id="log-repetitions"
          name="repetitions"
          type="number"
          inputMode="numeric"
          step={1}
          min={REPETITIONS_MIN}
          max={REPETITIONS_MAX}
          label={progress.repetitionsLabel}
          defaultValue={log?.repetitions}
          required
          errors={fieldErrors.repetitions}
        />
      </div>
      <TextAreaField
        id="log-notes"
        name="notes"
        label={progress.notesLabel}
        optionalLabel={common.optional}
        defaultValue={log?.notes ?? ""}
        maxLength={LOG_NOTES_MAX_LENGTH}
        errors={fieldErrors.notes}
      />
      <div className="flex flex-col-reverse gap-2 @sm:flex-row @sm:justify-end">
        {props.mode === "edit" && (
          <ButtonLink href={props.cancelHref} variant="secondary">
            {common.cancel}
          </ButtonLink>
        )}
        <SubmitButton isPending={isPending} pendingLabel={common.saving}>
          {mode === "create" ? progress.createLogSubmit : progress.saveLogSubmit}
        </SubmitButton>
      </div>
    </form>
  );
}
