import { getMessages } from "@/i18n";
import { formDataToRecord } from "@/shared/lib/form-validation";
import { isValidIsoDate } from "@/shared/lib/dates";
import { requiredText, z } from "@/shared/validation";
import {
  IMAGE_ALLOWED_MIME_TYPES,
  IMAGE_FIELD,
  IMAGE_MAX_BYTES,
  IMAGE_MAX_MEGABYTES,
  PAPER_ROUTINE_TITLE_MAX_LENGTH,
  ROUTINE_DATE_MAX,
  ROUTINE_DATE_MIN,
  ROUTINE_YEAR_MAX,
  ROUTINE_YEAR_MIN,
} from "./constants";

const { paperRoutines: messages, common } = getMessages();

export const paperRoutineIdSchema = z.uuid({ error: common.notFoundOrForbidden });

const routineDateSchema = z
  .string({ error: common.requiredField })
  .trim()
  .min(1, { error: common.requiredField, abort: true })
  .refine(isValidIsoDate, { error: messages.invalidDate, abort: true })
  .refine((date) => date >= ROUTINE_DATE_MIN && date <= ROUTINE_DATE_MAX, {
    error: messages.dateOutOfRange(ROUTINE_YEAR_MIN, ROUTINE_YEAR_MAX),
  });

// Un campo de archivo sin elegir llega como un File vacío.
const imageFileSchema = z
  .instanceof(File, { error: messages.imageRequired })
  .refine((file) => file.size > 0, { error: messages.imageRequired, abort: true })
  .refine((file) => (IMAGE_ALLOWED_MIME_TYPES as readonly string[]).includes(file.type), {
    error: messages.imageInvalidType,
    abort: true,
  })
  .refine((file) => file.size <= IMAGE_MAX_BYTES, {
    error: messages.imageTooLarge(IMAGE_MAX_MEGABYTES),
  });

export const paperRoutineDetailsSchema = z.object({
  title: requiredText(PAPER_ROUTINE_TITLE_MAX_LENGTH),
  routineDate: routineDateSchema,
});

export const newPaperRoutineSchema = paperRoutineDetailsSchema.extend({ image: imageFileSchema });

export function readNewPaperRoutineValues(formData: FormData): Record<string, unknown> {
  return { ...formDataToRecord(formData), image: formData.get(IMAGE_FIELD) };
}
