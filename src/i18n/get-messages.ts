import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "./constants";
import type { Messages } from "./messages.types";
import { es } from "./messages/es";

export type Locale = (typeof SUPPORTED_LOCALES)[number];

const MESSAGES_BY_LOCALE: Record<Locale, Messages> = { es };

export function getMessages(locale: Locale = DEFAULT_LOCALE): Messages {
  return MESSAGES_BY_LOCALE[locale];
}
