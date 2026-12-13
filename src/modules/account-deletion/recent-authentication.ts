interface AuthenticationMethodEntry {
  timestamp?: unknown;
}

// El claim amr lista cada método con que se autenticó la sesión (contraseña, enlace, 2FA) y cuándo.
export function getLastAuthenticationTime(amr: unknown): number | null {
  if (!Array.isArray(amr)) return null;
  const timestamps = amr.flatMap((entry: AuthenticationMethodEntry | string) =>
    typeof entry === "object" && entry !== null && typeof entry.timestamp === "number"
      ? [entry.timestamp]
      : [],
  );
  return timestamps.length > 0 ? Math.max(...timestamps) : null;
}

export function isRecentAuthentication(
  amr: unknown,
  nowInSeconds: number,
  maxAgeInSeconds: number,
): boolean {
  const lastAuthentication = getLastAuthenticationTime(amr);
  return lastAuthentication !== null && nowInSeconds - lastAuthentication <= maxAgeInSeconds;
}
