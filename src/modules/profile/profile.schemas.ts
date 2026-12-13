import { getMessages } from "@/i18n";
import { isSupportedTimeZone } from "@/shared/lib/time-zones";
import { optionalText, z } from "@/shared/validation";
import { DISPLAY_NAME_MAX_LENGTH } from "./constants";

const { account: messages } = getMessages();

export const profileSchema = z.object({
  displayName: optionalText(DISPLAY_NAME_MAX_LENGTH),
  timeZone: z
    .string({ error: messages.invalidTimeZone })
    .trim()
    .refine(isSupportedTimeZone, { error: messages.invalidTimeZone }),
});

export type ProfileInput = z.output<typeof profileSchema>;
