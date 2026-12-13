import { getMessages } from "@/i18n";

type AuthErrorMessages = ReturnType<typeof getMessages>["auth"]["errors"];

export function getAuthErrorMessage(error: { code?: string } | null | undefined): string {
  const messages: AuthErrorMessages = getMessages().auth.errors;
  const code = error?.code;
  if (code && code in messages) return messages[code as keyof AuthErrorMessages];
  return messages.unknown;
}
