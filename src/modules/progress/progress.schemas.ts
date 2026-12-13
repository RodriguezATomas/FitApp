import { getMessages } from "@/i18n";
import { isValidIsoDate } from "@/shared/lib/dates";
import { optionalDecimal, optionalText, requiredInteger, z } from "@/shared/validation";
import {
  LOG_NOTES_MAX_LENGTH,
  PERFORMED_ON_MIN,
  REPETITIONS_MAX,
  REPETITIONS_MIN,
  SETS_MAX,
  SETS_MIN,
  WEIGHT_DECIMALS,
  WEIGHT_MAX,
  WEIGHT_MIN_EXCLUSIVE,
  WEIGHT_UNITS,
} from "./constants";

const { common, progress: messages } = getMessages();

export const exerciseLogIdSchema = z.uuid();

// La fecha máxima depende de la zona horaria del usuario, por eso el esquema se arma con ella.
export function createExerciseLogValuesSchema(latestAllowedDate: string) {
  return z.object({
    performedOn: z
      .string({ error: common.requiredField })
      .trim()
      .min(1, { error: common.requiredField, abort: true })
      .refine(isValidIsoDate, { error: messages.dateInvalid, abort: true })
      .refine((date) => date >= PERFORMED_ON_MIN, { error: messages.dateTooEarly })
      .refine((date) => date <= latestAllowedDate, { error: messages.dateInFuture }),
    weight: optionalDecimal(WEIGHT_MIN_EXCLUSIVE, WEIGHT_MAX, WEIGHT_DECIMALS),
    weightUnit: z.enum(WEIGHT_UNITS, { error: messages.weightUnitInvalid }),
    sets: requiredInteger(SETS_MIN, SETS_MAX),
    repetitions: requiredInteger(REPETITIONS_MIN, REPETITIONS_MAX),
    notes: optionalText(LOG_NOTES_MAX_LENGTH),
  });
}

export function createNewExerciseLogSchema(latestAllowedDate: string) {
  return createExerciseLogValuesSchema(latestAllowedDate).extend({
    exerciseId: z.uuid({ error: messages.exerciseRequired }),
  });
}

export type ExerciseLogValues = z.output<ReturnType<typeof createExerciseLogValuesSchema>>;
export type NewExerciseLogInput = z.output<ReturnType<typeof createNewExerciseLogSchema>>;
