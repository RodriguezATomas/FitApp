import { GUEST_ONLY_PATHS, PROTECTED_PATH_PREFIXES } from "./constants";

// Los módulos con rutas privadas propias las pasan como prefijos adicionales.
export function isProtectedPath(
  pathname: string,
  additionalPrefixes: readonly string[] = [],
): boolean {
  return [...PROTECTED_PATH_PREFIXES, ...additionalPrefixes].some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function isGuestOnlyPath(pathname: string): boolean {
  return GUEST_ONLY_PATHS.includes(pathname);
}
