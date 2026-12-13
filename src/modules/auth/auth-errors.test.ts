import { describe, expect, it } from "vitest";
import { getAuthErrorMessage } from "./auth-errors";

describe("getAuthErrorMessage", () => {
  it("traduce códigos conocidos", () => {
    expect(getAuthErrorMessage({ code: "invalid_credentials" })).toBe(
      "Correo o contraseña incorrectos.",
    );
  });

  it("usa un mensaje genérico para códigos desconocidos o ausentes", () => {
    const generic = getAuthErrorMessage(null);
    expect(getAuthErrorMessage({ code: "something_new" })).toBe(generic);
    expect(generic).toMatch(/No pudimos completar/);
  });
});
