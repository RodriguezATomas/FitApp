"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getMessages } from "@/i18n";
import { getAuthorizedUser } from "@/modules/auth/server";
import {
  errorState,
  successState,
  validationErrorState,
  type ActionState,
} from "@/shared/lib/action-state";
import { formDataToRecord } from "@/shared/lib/form-validation";
import { toActionErrorState } from "@/shared/lib/server";
import { getTrimmedString } from "@/shared/validation";
import { ROUTINES_PATH } from "../constants";
import { routineDetailPath } from "../routes";
import {
  moveRoutineItemSchema,
  newRoutineItemSchema,
  recordIdSchema,
  routineInputSchema,
  routineItemValuesSchema,
} from "../routines.schemas";
import {
  addRoutineItem,
  createRoutine,
  deleteRoutine,
  moveRoutineItem,
  removeRoutineItem,
  updateRoutine,
  updateRoutineItem,
} from "../routines.service";

const ROUTINE_ID_FIELD = "routineId";
const ITEM_ID_FIELD = "itemId";

function readRecordId(formData: FormData, field: string) {
  return recordIdSchema.safeParse(getTrimmedString(formData, field));
}

function notFoundState(): ActionState {
  return errorState(getMessages().common.notFoundOrForbidden);
}

function sessionExpiredState(): ActionState {
  return errorState(getMessages().common.sessionExpired);
}

export async function createRoutineAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = routineInputSchema.safeParse(formDataToRecord(formData));
  if (!parsed.success)
    return validationErrorState(getMessages().common.formHasErrors, parsed.error);
  if (!(await getAuthorizedUser())) return sessionExpiredState();

  let routineId: string;
  try {
    routineId = await createRoutine(parsed.data);
  } catch (error) {
    return toActionErrorState("createRoutine", error);
  }
  revalidatePath(ROUTINES_PATH);
  redirect(routineDetailPath(routineId));
}

export async function updateRoutineAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const routineId = readRecordId(formData, ROUTINE_ID_FIELD);
  const parsed = routineInputSchema.safeParse(formDataToRecord(formData));
  if (!routineId.success) return notFoundState();
  if (!parsed.success)
    return validationErrorState(getMessages().common.formHasErrors, parsed.error);
  if (!(await getAuthorizedUser())) return sessionExpiredState();

  try {
    await updateRoutine(routineId.data, parsed.data);
  } catch (error) {
    return toActionErrorState("updateRoutine", error);
  }
  revalidatePath(ROUTINES_PATH, "layout");
  redirect(routineDetailPath(routineId.data));
}

export async function deleteRoutineAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const routineId = readRecordId(formData, ROUTINE_ID_FIELD);
  if (!routineId.success) return notFoundState();
  if (!(await getAuthorizedUser())) return sessionExpiredState();

  try {
    await deleteRoutine(routineId.data);
  } catch (error) {
    return toActionErrorState("deleteRoutine", error);
  }
  revalidatePath(ROUTINES_PATH, "layout");
  redirect(ROUTINES_PATH);
}

export async function addRoutineItemAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const routineId = readRecordId(formData, ROUTINE_ID_FIELD);
  const parsed = newRoutineItemSchema.safeParse(formDataToRecord(formData));
  if (!routineId.success) return notFoundState();
  if (!parsed.success)
    return validationErrorState(getMessages().common.formHasErrors, parsed.error);
  if (!(await getAuthorizedUser())) return sessionExpiredState();

  try {
    await addRoutineItem(routineId.data, parsed.data);
  } catch (error) {
    return toActionErrorState("addRoutineItem", error);
  }
  revalidatePath(ROUTINES_PATH, "layout");
  return successState(getMessages().routines.addItemSuccess);
}

export async function updateRoutineItemAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const routineId = readRecordId(formData, ROUTINE_ID_FIELD);
  const itemId = readRecordId(formData, ITEM_ID_FIELD);
  const parsed = routineItemValuesSchema.safeParse(formDataToRecord(formData));
  if (!routineId.success || !itemId.success) return notFoundState();
  if (!parsed.success)
    return validationErrorState(getMessages().common.formHasErrors, parsed.error);
  if (!(await getAuthorizedUser())) return sessionExpiredState();

  try {
    await updateRoutineItem(routineId.data, itemId.data, parsed.data);
  } catch (error) {
    return toActionErrorState("updateRoutineItem", error);
  }
  revalidatePath(routineDetailPath(routineId.data));
  return successState(getMessages().routines.itemSaved);
}

export async function removeRoutineItemAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const routineId = readRecordId(formData, ROUTINE_ID_FIELD);
  const itemId = readRecordId(formData, ITEM_ID_FIELD);
  if (!routineId.success || !itemId.success) return notFoundState();
  if (!(await getAuthorizedUser())) return sessionExpiredState();

  try {
    await removeRoutineItem(routineId.data, itemId.data);
  } catch (error) {
    return toActionErrorState("removeRoutineItem", error);
  }
  revalidatePath(ROUTINES_PATH, "layout");
  return successState();
}

export async function moveRoutineItemAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = moveRoutineItemSchema.safeParse(formDataToRecord(formData));
  if (!parsed.success) return errorState(getMessages().routines.moveFailed);
  if (!(await getAuthorizedUser())) return sessionExpiredState();

  try {
    await moveRoutineItem(parsed.data);
  } catch (error) {
    return toActionErrorState("moveRoutineItem", error);
  }
  revalidatePath(routineDetailPath(parsed.data.routineId));
  return successState();
}
