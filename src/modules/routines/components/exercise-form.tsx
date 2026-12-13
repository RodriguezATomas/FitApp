"use client";

import { getMessages } from "@/i18n";
import {
  ButtonLink,
  CHECKBOX_CLASSES,
  ERROR_TEXT_CLASSES,
  FormErrorSummary,
  HINT_CLASSES,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
  useValidatedAction,
} from "@/shared/ui";
import { createExerciseAction, updateExerciseAction } from "../actions/exercise.actions";
import {
  EXERCISE_DIFFICULTIES,
  EXERCISE_NOTES_MAX_LENGTH,
  EXERCISES_PATH,
  MUSCLE_GROUPS,
  NAME_MAX_LENGTH,
  ROUTINE_ID_QUERY_PARAM,
  VIDEO_URL_MAX_LENGTH,
} from "../constants";
import { exerciseDetailPath, routineDetailPath } from "../routes";
import { exerciseInputSchema, readExerciseFormValues } from "../routines.schemas";
import type { Exercise } from "../routines.types";

const MUSCLE_GROUPS_FIELD = "muscleGroups";
const MUSCLE_GROUPS_HINT_ID = "muscle-groups-hint";
const MUSCLE_GROUPS_ERROR_ID = "muscle-groups-error";

interface ExerciseFormProps {
  exercise?: Exercise;
  routineId?: string;
}

export function ExerciseForm({ exercise, routineId }: ExerciseFormProps) {
  const { common, routines } = getMessages();
  const { formRef, state, isPending, hasClientErrors, fieldErrors, handleSubmit } =
    useValidatedAction({
      action: exercise ? updateExerciseAction : createExerciseAction,
      schema: exerciseInputSchema,
      readValues: readExerciseFormValues,
    });
  const muscleGroupErrors = fieldErrors[MUSCLE_GROUPS_FIELD];
  const cancelHref = exercise
    ? exerciseDetailPath(exercise.id)
    : routineId
      ? routineDetailPath(routineId)
      : EXERCISES_PATH;

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormErrorSummary
        state={state}
        hasClientErrors={hasClientErrors}
        clientErrorMessage={common.formHasErrors}
      />
      {exercise && <input type="hidden" name="exerciseId" value={exercise.id} />}
      {routineId && <input type="hidden" name={ROUTINE_ID_QUERY_PARAM} value={routineId} />}

      <TextField
        name="name"
        label={routines.exerciseNameLabel}
        hint={routines.exerciseNameHint}
        defaultValue={exercise?.name}
        maxLength={NAME_MAX_LENGTH}
        required
        autoComplete="off"
        errors={fieldErrors.name}
      />

      <fieldset
        aria-describedby={[MUSCLE_GROUPS_HINT_ID, muscleGroupErrors && MUSCLE_GROUPS_ERROR_ID]
          .filter(Boolean)
          .join(" ")}
        className="space-y-2"
      >
        <legend className="text-sm font-medium">
          {routines.muscleGroupsLabel}{" "}
          <span className="text-muted font-normal">{common.optional}</span>
        </legend>
        <p id={MUSCLE_GROUPS_HINT_ID} className={HINT_CLASSES}>
          {routines.muscleGroupsHint}
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {MUSCLE_GROUPS.map((group) => (
            <label key={group} className="flex min-h-11 items-center gap-3 text-sm">
              <input
                type="checkbox"
                name={MUSCLE_GROUPS_FIELD}
                value={group}
                defaultChecked={exercise?.muscleGroups.includes(group)}
                className={CHECKBOX_CLASSES}
              />
              {routines.muscleGroupLabels[group]}
            </label>
          ))}
        </div>
        {muscleGroupErrors && (
          <p id={MUSCLE_GROUPS_ERROR_ID} className={ERROR_TEXT_CLASSES}>
            {muscleGroupErrors.join(" ")}
          </p>
        )}
      </fieldset>

      <SelectField
        name="difficulty"
        label={routines.difficultyLabel}
        optionalLabel={common.optional}
        defaultValue={exercise?.difficulty ?? ""}
        errors={fieldErrors.difficulty}
      >
        <option value="">{common.noneOption}</option>
        {EXERCISE_DIFFICULTIES.map((difficulty) => (
          <option key={difficulty} value={difficulty}>
            {routines.difficultyLabels[difficulty]}
          </option>
        ))}
      </SelectField>

      <TextAreaField
        name="notes"
        label={routines.exerciseNotesLabel}
        hint={routines.exerciseNotesHint}
        optionalLabel={common.optional}
        defaultValue={exercise?.notes ?? ""}
        maxLength={EXERCISE_NOTES_MAX_LENGTH}
        errors={fieldErrors.notes}
      />

      {exercise?.videoPath ? (
        <p className={HINT_CLASSES}>{routines.videoUrlBlockedByUpload}</p>
      ) : (
        <TextField
          name="videoUrl"
          type="url"
          inputMode="url"
          label={routines.videoUrlLabel}
          hint={routines.videoUrlHint}
          optionalLabel={common.optional}
          defaultValue={exercise?.videoUrl ?? ""}
          maxLength={VIDEO_URL_MAX_LENGTH}
          placeholder="https://"
          errors={fieldErrors.videoUrl}
        />
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <ButtonLink href={cancelHref} variant="secondary">
          {common.cancel}
        </ButtonLink>
        <SubmitButton isPending={isPending} pendingLabel={common.saving}>
          {exercise ? routines.saveExerciseSubmit : routines.createExerciseSubmit}
        </SubmitButton>
      </div>
    </form>
  );
}
