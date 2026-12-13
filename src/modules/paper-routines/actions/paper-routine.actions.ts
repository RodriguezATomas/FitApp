"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getMessages } from "@/i18n";
import { getAuthorizedUser } from "@/modules/auth/server";
import { errorState, validationErrorState, type ActionState } from "@/shared/lib/action-state";
import { formDataToRecord } from "@/shared/lib/form-validation";
import { toActionErrorState } from "@/shared/lib/server";
import { getTrimmedString } from "@/shared/validation";
import { IMAGE_ERROR_REASONS, PAPER_ROUTINES_PATH } from "../constants";
import {
  newPaperRoutineSchema,
  paperRoutineDetailsSchema,
  paperRoutineIdSchema,
  readNewPaperRoutineValues,
} from "../paper-routines.schemas";
import {
  createPaperRoutine,
  deletePaperRoutine,
  updatePaperRoutineDetails,
} from "../paper-routines.service";
import { paperRoutineDetailPath } from "../routes";

const PAPER_ROUTINE_ID_FIELD = "paperRoutineId";

function readPaperRoutineId(formData: FormData) {
  return paperRoutineIdSchema.safeParse(getTrimmedString(formData, PAPER_ROUTINE_ID_FIELD));
}

function sessionExpiredState(): ActionState {
  return errorState(getMessages().common.sessionExpired);
}

function imageErrorMessages(): Record<string, string> {
  const { paperRoutines } = getMessages();
  return {
    [IMAGE_ERROR_REASONS.notConfigured]: paperRoutines.uploadNotConfigured,
    [IMAGE_ERROR_REASONS.invalidContent]: paperRoutines.imageInvalidContent,
  };
}

export async function createPaperRoutineAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getAuthorizedUser();
  if (!user) return sessionExpiredState();
  let paperRoutineId: string;
  try {
    const parsed = newPaperRoutineSchema.safeParse(readNewPaperRoutineValues(formData));
    if (!parsed.success) {
      return validationErrorState(getMessages().common.formHasErrors, parsed.error);
    }
    paperRoutineId = await createPaperRoutine(user.id, parsed.data);
  } catch (error) {
    return toActionErrorState("createPaperRoutine", error, imageErrorMessages());
  }
  revalidatePath(PAPER_ROUTINES_PATH);
  redirect(paperRoutineDetailPath(paperRoutineId));
}

export async function updatePaperRoutineAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const paperRoutineId = readPaperRoutineId(formData);
  if (!paperRoutineId.success) return errorState(getMessages().common.notFoundOrForbidden);
  if (!(await getAuthorizedUser())) return sessionExpiredState();
  try {
    const parsed = paperRoutineDetailsSchema.safeParse(formDataToRecord(formData));
    if (!parsed.success) {
      return validationErrorState(getMessages().common.formHasErrors, parsed.error);
    }
    await updatePaperRoutineDetails(paperRoutineId.data, parsed.data);
  } catch (error) {
    return toActionErrorState("updatePaperRoutine", error);
  }
  revalidatePath(PAPER_ROUTINES_PATH);
  redirect(paperRoutineDetailPath(paperRoutineId.data));
}

export async function deletePaperRoutineAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const paperRoutineId = readPaperRoutineId(formData);
  if (!paperRoutineId.success) return errorState(getMessages().common.notFoundOrForbidden);
  if (!(await getAuthorizedUser())) return sessionExpiredState();
  try {
    await deletePaperRoutine(paperRoutineId.data);
  } catch (error) {
    return toActionErrorState("deletePaperRoutine", error);
  }
  revalidatePath(PAPER_ROUTINES_PATH);
  redirect(PAPER_ROUTINES_PATH);
}
