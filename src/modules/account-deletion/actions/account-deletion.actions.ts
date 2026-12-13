"use server";

import { redirect } from "next/navigation";
import { getMessages } from "@/i18n";
import { getAuthorizedUser } from "@/modules/auth/server";
import { errorState, validationErrorState, type ActionState } from "@/shared/lib/action-state";
import { formDataToRecord } from "@/shared/lib/form-validation";
import { toActionErrorState } from "@/shared/lib/server";
import { createAccountDeletionSchema } from "../account-deletion.schemas";
import { deleteAccount } from "../account-deletion.service";
import { ACCOUNT_DELETED_PATH, ACCOUNT_DELETION_ERROR_REASONS } from "../constants";

function accountDeletionErrorMessages(): Record<string, string> {
  const { accountDeletion } = getMessages();
  return {
    [ACCOUNT_DELETION_ERROR_REASONS.notAvailable]: accountDeletion.notAvailable,
    [ACCOUNT_DELETION_ERROR_REASONS.reauthenticationRequired]:
      accountDeletion.reauthenticationRequired,
  };
}

export async function deleteAccountAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { common } = getMessages();
  const user = await getAuthorizedUser();
  if (!user) return errorState(common.sessionExpired);
  const parsed = createAccountDeletionSchema(user.email).safeParse(formDataToRecord(formData));
  if (!parsed.success) return validationErrorState(common.formHasErrors, parsed.error);
  try {
    await deleteAccount(user);
  } catch (error) {
    return toActionErrorState("deleteAccountAction", error, accountDeletionErrorMessages());
  }
  redirect(ACCOUNT_DELETED_PATH);
}
