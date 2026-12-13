import { getMessages } from "@/i18n";
import { z } from "@/shared/validation";
import { CONFIRMATION_FIELD } from "./constants";

const { accountDeletion, common } = getMessages();

export function createAccountDeletionSchema(email: string) {
  return z.object({
    [CONFIRMATION_FIELD]: z
      .string({ error: common.requiredField })
      .trim()
      .min(1, { error: common.requiredField })
      .refine((value) => value.toLowerCase() === email.toLowerCase(), {
        error: accountDeletion.confirmationMismatch,
      }),
  });
}
