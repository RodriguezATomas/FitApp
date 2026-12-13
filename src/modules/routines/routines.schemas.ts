import { getMessages } from "@/i18n";
import { formDataToRecord } from "@/shared/lib/form-validation";
import { getStringList, z } from "@/shared/validation";
import {
  EXERCISE_DIFFICULTIES,
  EXERCISE_NOTES_MAX_LENGTH,
  MOVE_DIRECTIONS,
  MUSCLE_GROUPS,
  NAME_MAX_LENGTH,
  REPETITIONS_MAX,
  REPETITIONS_MIN,
  REST_SECONDS_MAX,
  REST_SECONDS_MIN,
  ROUTINE_DESCRIPTION_MAX_LENGTH,
  ROUTINE_ITEM_NOTES_MAX_LENGTH,
  SETS_MAX,
  SETS_MIN,
  VIDEO_ALLOWED_MIME_TYPES,
  VIDEO_MAX_BYTES,
  VIDEO_URL_MAX_LENGTH,
} from "./constants";
import { parseVideoUrl } from "./video-url";

const MUSCLE_GROUPS_FIELD = "muscleGroups";
const { common, routines: messages } = getMessages();

function isBlank(value: unknown): boolean {
  return value === undefined || value === null || String(value).trim() === "";
}

const requiredText = (maxLength: number) =>
  z
    .string({ error: common.requiredField })
    .trim()
    .min(1, { error: common.requiredField })
    .max(maxLength, { error: common.textTooLong(maxLength) });

const optionalText = (maxLength: number) =>
  z.preprocess(
    (value) => (isBlank(value) ? null : String(value).trim()),
    z
      .string()
      .max(maxLength, { error: common.textTooLong(maxLength) })
      .nullable(),
  );

const optionalInteger = (min: number, max: number) =>
  z.preprocess(
    (value) => (isBlank(value) ? null : Number(String(value).trim())),
    z
      .number({ error: common.integerOutOfRange(min, max) })
      .int({ error: common.integerOutOfRange(min, max) })
      .min(min, { error: common.integerOutOfRange(min, max) })
      .max(max, { error: common.integerOutOfRange(min, max) })
      .nullable(),
  );

export const recordIdSchema = z.uuid();

export const exerciseInputSchema = z.object({
  name: requiredText(NAME_MAX_LENGTH),
  muscleGroups: z
    .array(z.enum(MUSCLE_GROUPS))
    .max(MUSCLE_GROUPS.length)
    .transform((groups) => [...new Set(groups)]),
  difficulty: z.preprocess(
    (value) => (isBlank(value) ? null : value),
    z.enum(EXERCISE_DIFFICULTIES).nullable(),
  ),
  notes: optionalText(EXERCISE_NOTES_MAX_LENGTH),
  videoUrl: optionalText(VIDEO_URL_MAX_LENGTH).refine(
    (value) => value === null || parseVideoUrl(value) !== null,
    { error: messages.videoUrlInvalid },
  ),
});

export const routineInputSchema = z.object({
  name: requiredText(NAME_MAX_LENGTH),
  description: optionalText(ROUTINE_DESCRIPTION_MAX_LENGTH),
});

export const routineItemValuesSchema = z.object({
  sets: optionalInteger(SETS_MIN, SETS_MAX),
  repetitions: optionalInteger(REPETITIONS_MIN, REPETITIONS_MAX),
  restSeconds: optionalInteger(REST_SECONDS_MIN, REST_SECONDS_MAX),
  notes: optionalText(ROUTINE_ITEM_NOTES_MAX_LENGTH),
});

export const newRoutineItemSchema = routineItemValuesSchema.extend({
  exerciseId: z.uuid({ error: messages.itemExerciseRequired }),
});

export const moveRoutineItemSchema = z.object({
  routineId: recordIdSchema,
  itemId: recordIdSchema,
  direction: z.enum(MOVE_DIRECTIONS),
});

export const videoUploadRequestSchema = z.object({
  exerciseId: recordIdSchema,
  mimeType: z.enum(VIDEO_ALLOWED_MIME_TYPES),
  size: z.number().int().positive().max(VIDEO_MAX_BYTES),
});

export const videoUploadCompletionSchema = z.object({
  exerciseId: recordIdSchema,
  path: z.string().min(1).max(300),
});

export type ExerciseInput = z.infer<typeof exerciseInputSchema>;
export type RoutineInput = z.infer<typeof routineInputSchema>;
export type RoutineItemValues = z.infer<typeof routineItemValuesSchema>;
export type NewRoutineItemInput = z.infer<typeof newRoutineItemSchema>;
export type MoveRoutineItemInput = z.infer<typeof moveRoutineItemSchema>;
export type VideoUploadRequest = z.infer<typeof videoUploadRequestSchema>;
export type VideoUploadCompletion = z.infer<typeof videoUploadCompletionSchema>;

// Los checkboxes repiten el nombre del campo, por eso se leen aparte del resto del formulario.
export function readExerciseFormValues(formData: FormData): Record<string, unknown> {
  return {
    ...formDataToRecord(formData),
    [MUSCLE_GROUPS_FIELD]: getStringList(formData, MUSCLE_GROUPS_FIELD),
  };
}
