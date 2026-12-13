import { describe, expect, it } from "vitest";
import { getSafeRedirectPath } from "./redirects";

describe("getSafeRedirectPath", () => {
  it("conserva rutas internas con query", () => {
    expect(getSafeRedirectPath("/routines/abc?tab=1")).toBe("/routines/abc?tab=1");
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "\\\\evil.example",
    "/\tevil",
    "javascript:alert(1)",
    "",
    undefined,
    null,
  ])("bloquea destinos externos o inválidos: %s", (candidate) => {
    expect(getSafeRedirectPath(candidate, "/dashboard")).toBe("/dashboard");
  });
});
