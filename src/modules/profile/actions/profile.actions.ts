"use server";

import { revalidatePath } from "next/cache";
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
import { profileSchema } from "../profile.schemas";
import { updateProfile } from "../profile.service";

export async function updateProfileAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getAuthorizedUser();
  if (!user) return errorState(getMessages().common.sessionExpired);
  const parsed = profileSchema.safeParse(formDataToRecord(formData));
  if (!parsed.success)
    return validationErrorState(getMessages().common.formHasErrors, parsed.error);
  try {
    await updateProfile(user.id, parsed.data);
  } catch (error) {
    return toActionErrorState("updateProfile", error, {});
  }
  // La zona horaria cambia cómo se muestran las fechas en todas las secciones.
  revalidatePath("/", "layout");
  return successState(getMessages().account.profileSaved);
}
