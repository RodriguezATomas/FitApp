import { describe, expect, it } from "vitest";
import { evaluatePasswordRules, isPasswordStrong } from "./password-rules";

describe("evaluatePasswordRules", () => {
  it("acepta una contraseña larga con letras y números", () => {
    expect(isPasswordStrong("montaña-roja-42", "ana@example.com")).toBe(true);
  });

  it("marca cada regla incumplida", () => {
    const failed = evaluatePasswordRules("corta1", "ana@example.com")
      .filter((rule) => !rule.passed)
      .map((rule) => rule.id);
    expect(failed).toEqual(["length"]);
    expect(
      evaluatePasswordRules("solamenteletras").find((r) => r.id === "lettersAndDigits")?.passed,
    ).toBe(false);
  });

  it("rechaza contraseñas comunes sin importar mayúsculas", () => {
    expect(isPasswordStrong("Password123")).toBe(false);
  });

  it("rechaza contraseñas que contienen el usuario del correo", () => {
    expect(isPasswordStrong("mariaperez2024", "mariaperez@example.com")).toBe(false);
  });

  it("no marca reglas como cumplidas con la contraseña vacía", () => {
    expect(evaluatePasswordRules("").every((rule) => !rule.passed)).toBe(true);
  });
});
