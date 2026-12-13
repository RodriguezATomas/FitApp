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
import { toActionErrorState } from "@/shared/lib/server";
import { getTrimmedString } from "@/shared/validation";
import {
  EXERCISE_ERROR_REASONS,
  EXERCISES_PATH,
  ROUTINE_ID_QUERY_PARAM,
  ROUTINES_PATH,
  VIDEO_ERROR_REASONS,
} from "../constants";
import {
  completeVideoUpload,
  createVideoUploadTicket,
  removeExerciseVideo,
} from "../exercise-videos.service";
import { createExercise, deleteExercise, updateExercise } from "../exercises.service";
import { exerciseDetailPath, routineWithPreselectedExercisePath } from "../routes";
import {
  exerciseInputSchema,
  readExerciseFormValues,
  recordIdSchema,
  videoUploadCompletionSchema,
  videoUploadRequestSchema,
} from "../routines.schemas";
import type { VideoUploadTicket } from "../routines.types";

const EXERCISE_ID_FIELD = "exerciseId";

export type VideoUploadTicketResult =
  { ok: true; ticket: VideoUploadTicket } | { ok: false; message: string };

function getExerciseReasonMessages(): Record<string, string> {
  const { routines } = getMessages();
  return {
    [EXERCISE_ERROR_REASONS.videoUrlBlockedByUpload]: routines.videoUrlBlockedByUpload,
    [VIDEO_ERROR_REASONS.notConfigured]: routines.videoUploadNotConfigured,
    [VIDEO_ERROR_REASONS.invalidContent]: routines.videoFileInvalidContent,
  };
}

function sessionExpiredState(): ActionState {
  return errorState(getMessages().common.sessionExpired);
}

export async function createExerciseAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = exerciseInputSchema.safeParse(readExerciseFormValues(formData));
  if (!parsed.success)
    return validationErrorState(getMessages().common.formHasErrors, parsed.error);
  const routineId = recordIdSchema.safeParse(getTrimmedString(formData, ROUTINE_ID_QUERY_PARAM));
  if (!(await getAuthorizedUser())) return sessionExpiredState();

  let exerciseId: string;
  try {
    exerciseId = await createExercise(parsed.data);
  } catch (error) {
    return toActionErrorState("createExercise", error, getExerciseReasonMessages());
  }
  revalidatePath(EXERCISES_PATH);
  redirect(
    routineId.success
      ? routineWithPreselectedExercisePath(routineId.data, exerciseId)
      : exerciseDetailPath(exerciseId),
  );
}

export async function updateExerciseAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const exerciseId = recordIdSchema.safeParse(getTrimmedString(formData, EXERCISE_ID_FIELD));
  const parsed = exerciseInputSchema.safeParse(readExerciseFormValues(formData));
  if (!exerciseId.success) return errorState(getMessages().common.notFoundOrForbidden);
  if (!parsed.success)
    return validationErrorState(getMessages().common.formHasErrors, parsed.error);
  if (!(await getAuthorizedUser())) return sessionExpiredState();

  try {
    await updateExercise(exerciseId.data, parsed.data);
  } catch (error) {
    return toActionErrorState("updateExercise", error, getExerciseReasonMessages());
  }
  revalidatePath(EXERCISES_PATH, "layout");
  revalidatePath(ROUTINES_PATH, "layout");
  redirect(exerciseDetailPath(exerciseId.data));
}

export async function deleteExerciseAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const exerciseId = recordIdSchema.safeParse(getTrimmedString(formData, EXERCISE_ID_FIELD));
  if (!exerciseId.success) return errorState(getMessages().common.notFoundOrForbidden);
  const user = await getAuthorizedUser();
  if (!user) return sessionExpiredState();

  try {
    await deleteExercise(user.id, exerciseId.data);
  } catch (error) {
    return toActionErrorState("deleteExercise", error);
  }
  revalidatePath(EXERCISES_PATH, "layout");
  revalidatePath(ROUTINES_PATH, "layout");
  redirect(EXERCISES_PATH);
}

export async function requestVideoUploadAction(request: unknown): Promise<VideoUploadTicketResult> {
  const { common } = getMessages();
  const parsed = videoUploadRequestSchema.safeParse(request);
  if (!parsed.success) return { ok: false, message: common.formHasErrors };
  const user = await getAuthorizedUser();
  if (!user) return { ok: false, message: common.sessionExpired };

  try {
    return { ok: true, ticket: await createVideoUploadTicket(user.id, parsed.data) };
  } catch (error) {
    const state = toActionErrorState("requestVideoUpload", error, getExerciseReasonMessages());
    return { ok: false, message: state.message ?? common.genericError };
  }
}

export async function completeVideoUploadAction(completion: unknown): Promise<ActionState> {
  const parsed = videoUploadCompletionSchema.safeParse(completion);
  if (!parsed.success) return errorState(getMessages().common.formHasErrors);
  const user = await getAuthorizedUser();
  if (!user) return sessionExpiredState();

  try {
    await completeVideoUpload(user.id, parsed.data);
  } catch (error) {
    return toActionErrorState("completeVideoUpload", error, getExerciseReasonMessages());
  }
  revalidatePath(exerciseDetailPath(parsed.data.exerciseId), "layout");
  return successState(getMessages().routines.videoUploadSuccess);
}

export async function removeExerciseVideoAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const exerciseId = recordIdSchema.safeParse(getTrimmedString(formData, EXERCISE_ID_FIELD));
  if (!exerciseId.success) return errorState(getMessages().common.notFoundOrForbidden);
  if (!(await getAuthorizedUser())) return sessionExpiredState();

  try {
    await removeExerciseVideo(exerciseId.data);
  } catch (error) {
    return toActionErrorState("removeExerciseVideo", error);
  }
  revalidatePath(exerciseDetailPath(exerciseId.data), "layout");
  return successState(getMessages().routines.videoRemoved);
}
