import { describe, expect, it } from "vitest";
import { createNewPasswordSchema, loginSchema, signupSchema, totpCodeSchema } from "./auth.schemas";

describe("auth schemas", () => {
  it("normaliza el correo", () => {
    const result = loginSchema.parse({ email: "  Ana@Example.COM ", password: "x" });
    expect(result.email).toBe("ana@example.com");
  });

  it("exige confirmación idéntica y contraseña fuerte en el registro", () => {
    const result = signupSchema.safeParse({
      email: "ana@example.com",
      password: "montaña-roja-42",
      passwordConfirmation: "otra-cosa-42",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(["passwordConfirmation"]);
  });

  it("rechaza contraseñas de más de 72 caracteres", () => {
    const longPassword = `a1${"x".repeat(80)}`;
    const result = createNewPasswordSchema("ana@example.com").safeParse({
      password: longPassword,
      passwordConfirmation: longPassword,
    });
    expect(result.success).toBe(false);
  });

  it("solo acepta códigos TOTP de 6 dígitos", () => {
    expect(totpCodeSchema.safeParse({ code: "123456" }).success).toBe(true);
    expect(totpCodeSchema.safeParse({ code: "12345a" }).success).toBe(false);
    expect(totpCodeSchema.safeParse({ code: "1234567" }).success).toBe(false);
  });
});
