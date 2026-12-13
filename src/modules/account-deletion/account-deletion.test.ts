import { describe, expect, it } from "vitest";
import { createAccountDeletionSchema } from "./account-deletion.schemas";
import { getLastAuthenticationTime, isRecentAuthentication } from "./recent-authentication";

const FIFTEEN_MINUTES = 15 * 60;

describe("createAccountDeletionSchema", () => {
  const schema = createAccountDeletionSchema("Persona@Example.test");

  it("acepta el correo de la cuenta sin importar mayúsculas ni espacios", () => {
    expect(schema.safeParse({ confirmation: "  persona@example.test " }).success).toBe(true);
  });

  it("rechaza otro correo o un campo vacío con un mensaje claro", () => {
    expect(schema.safeParse({ confirmation: "otra@example.test" }).error?.issues[0].message).toBe(
      "El correo no coincide con el de tu cuenta.",
    );
    expect(schema.safeParse({ confirmation: "" }).error?.issues[0].message).toBe(
      "Completá este campo.",
    );
  });
});

describe("ingreso reciente", () => {
  const now = 1_800_000_000;

  it("usa el último método con que se autenticó la sesión", () => {
    const amr = [
      { method: "password", timestamp: now - 3600 },
      { method: "totp", timestamp: now - 60 },
    ];
    expect(getLastAuthenticationTime(amr)).toBe(now - 60);
    expect(isRecentAuthentication(amr, now, FIFTEEN_MINUTES)).toBe(true);
  });

  it("pide volver a ingresar si pasó demasiado tiempo o no hay datos", () => {
    expect(
      isRecentAuthentication(
        [{ method: "password", timestamp: now - FIFTEEN_MINUTES - 1 }],
        now,
        FIFTEEN_MINUTES,
      ),
    ).toBe(false);
    expect(isRecentAuthentication(["password"], now, FIFTEEN_MINUTES)).toBe(false);
    expect(isRecentAuthentication(undefined, now, FIFTEEN_MINUTES)).toBe(false);
  });
});
