"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getMessages } from "@/i18n";
import { getAuthorizedUser } from "@/modules/auth/server";
import { getUserTimeZone } from "@/modules/profile/server";
import {
  errorState,
  successState,
  validationErrorState,
  type ActionState,
} from "@/shared/lib/action-state";
import { getTodayInTimeZone } from "@/shared/lib/dates";
import { formDataToRecord } from "@/shared/lib/form-validation";
import { toActionErrorState } from "@/shared/lib/server";
import { getTrimmedString } from "@/shared/validation";
import { PROGRESS_PATH } from "../constants";
import {
  createExerciseLogValuesSchema,
  createNewExerciseLogSchema,
  exerciseLogIdSchema,
} from "../progress.schemas";
import { createExerciseLog, deleteExerciseLog, updateExerciseLog } from "../progress.service";
import { progressPath } from "../routes";

const LOG_ID_FIELD = "logId";

function readLogId(formData: FormData) {
  return exerciseLogIdSchema.safeParse(getTrimmedString(formData, LOG_ID_FIELD));
}

function sessionExpiredState(): ActionState {
  return errorState(getMessages().common.sessionExpired);
}

// "Hoy" se calcula con la zona horaria del perfil, no con la del servidor.
async function getUserToday(): Promise<string> {
  return getTodayInTimeZone(await getUserTimeZone());
}

export async function createExerciseLogAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!(await getAuthorizedUser())) return sessionExpiredState();
  try {
    const parsed = createNewExerciseLogSchema(await getUserToday()).safeParse(
      formDataToRecord(formData),
    );
    if (!parsed.success)
      return validationErrorState(getMessages().common.formHasErrors, parsed.error);
    await createExerciseLog(parsed.data);
  } catch (error) {
    return toActionErrorState("createExerciseLog", error);
  }
  revalidatePath(PROGRESS_PATH);
  return successState(getMessages().progress.logCreated);
}

export async function updateExerciseLogAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const logId = readLogId(formData);
  if (!logId.success) return errorState(getMessages().common.notFoundOrForbidden);
  if (!(await getAuthorizedUser())) return sessionExpiredState();

  let exerciseId: string;
  try {
    const parsed = createExerciseLogValuesSchema(await getUserToday()).safeParse(
      formDataToRecord(formData),
    );
    if (!parsed.success)
      return validationErrorState(getMessages().common.formHasErrors, parsed.error);
    exerciseId = await updateExerciseLog(logId.data, parsed.data);
  } catch (error) {
    return toActionErrorState("updateExerciseLog", error);
  }
  revalidatePath(PROGRESS_PATH);
  redirect(progressPath({ exerciseId }));
}

export async function deleteExerciseLogAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const logId = readLogId(formData);
  if (!logId.success) return errorState(getMessages().common.notFoundOrForbidden);
  if (!(await getAuthorizedUser())) return sessionExpiredState();
  try {
    await deleteExerciseLog(logId.data);
  } catch (error) {
    return toActionErrorState("deleteExerciseLog", error);
  }
  revalidatePath(PROGRESS_PATH);
  return successState();
}
