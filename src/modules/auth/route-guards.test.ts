import { describe, expect, it } from "vitest";
import { isGuestOnlyPath, isProtectedPath } from "./route-guards";

describe("route guards", () => {
  it("protege las secciones privadas y sus subrutas", () => {
    expect(isProtectedPath("/dashboard")).toBe(true);
    expect(isProtectedPath("/account/security")).toBe(true);
    expect(isProtectedPath("/login/mfa")).toBe(true);
  });

  it("protege los prefijos adicionales de otros módulos", () => {
    expect(isProtectedPath("/routines/123", ["/routines"])).toBe(true);
    expect(isProtectedPath("/routines", [])).toBe(false);
  });

  it("no confunde prefijos parecidos", () => {
    expect(isProtectedPath("/dashboarding")).toBe(false);
    expect(isProtectedPath("/")).toBe(false);
  });

  it("solo /login exacto es exclusivo para visitantes, no /login/mfa", () => {
    expect(isGuestOnlyPath("/login")).toBe(true);
    expect(isGuestOnlyPath("/login/mfa")).toBe(false);
  });
});
