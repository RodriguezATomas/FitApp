import { DEFAULT_AUTHENTICATED_PATH } from "./constants";

const URL_PARSE_BASE = "http://localhost";
const FIRST_PRINTABLE_CHAR_CODE = 32;

function hasControlCharacters(value: string): boolean {
  return [...value].some((character) => character.charCodeAt(0) < FIRST_PRINTABLE_CHAR_CODE);
}

// Solo acepta rutas internas para evitar redirecciones abiertas hacia otros sitios.
export function getSafeRedirectPath(
  candidate: string | null | undefined,
  fallback: string = DEFAULT_AUTHENTICATED_PATH,
): string {
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//")) return fallback;
  if (candidate.includes("\\") || hasControlCharacters(candidate)) return fallback;
  const parsed = new URL(candidate, URL_PARSE_BASE);
  if (parsed.origin !== URL_PARSE_BASE) return fallback;
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}
