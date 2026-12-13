import { getMessages } from "@/i18n";
import type { FieldErrors } from "@/shared/lib/action-state";
import { TextAreaField, TextField } from "@/shared/ui";
import {
  REPETITIONS_MAX,
  REPETITIONS_MIN,
  REST_SECONDS_MAX,
  REST_SECONDS_MIN,
  ROUTINE_ITEM_NOTES_MAX_LENGTH,
  SETS_MAX,
  SETS_MIN,
} from "../constants";
import type { RoutineItem } from "../routines.types";

interface RoutineItemFieldsProps {
  idPrefix: string;
  item?: RoutineItem;
  fieldErrors: FieldErrors;
}

export function RoutineItemFields({ idPrefix, item, fieldErrors }: RoutineItemFieldsProps) {
  const { common, routines } = getMessages();
  return (
    <div className="@container space-y-4">
      <div className="grid gap-4 @md:grid-cols-3">
        <TextField
          id={`${idPrefix}-sets`}
          name="sets"
          type="number"
          inputMode="numeric"
          min={SETS_MIN}
          max={SETS_MAX}
          step={1}
          label={routines.itemSetsLabel}
          optionalLabel={common.optional}
          defaultValue={item?.sets ?? ""}
          errors={fieldErrors.sets}
        />
        <TextField
          id={`${idPrefix}-repetitions`}
          name="repetitions"
          type="number"
          inputMode="numeric"
          min={REPETITIONS_MIN}
          max={REPETITIONS_MAX}
          step={1}
          label={routines.itemRepetitionsLabel}
          optionalLabel={common.optional}
          defaultValue={item?.repetitions ?? ""}
          errors={fieldErrors.repetitions}
        />
        <TextField
          id={`${idPrefix}-rest`}
          name="restSeconds"
          type="number"
          inputMode="numeric"
          min={REST_SECONDS_MIN}
          max={REST_SECONDS_MAX}
          step={1}
          label={routines.itemRestLabel}
          hint={routines.itemRestHint(REST_SECONDS_MAX)}
          optionalLabel={common.optional}
          defaultValue={item?.restSeconds ?? ""}
          errors={fieldErrors.restSeconds}
        />
      </div>
      <TextAreaField
        id={`${idPrefix}-notes`}
        name="notes"
        label={routines.itemNotesLabel}
        optionalLabel={common.optional}
        defaultValue={item?.notes ?? ""}
        maxLength={ROUTINE_ITEM_NOTES_MAX_LENGTH}
        errors={fieldErrors.notes}
      />
    </div>
  );
}
