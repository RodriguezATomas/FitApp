import { describe, expect, it } from "vitest";
import { z } from "@/shared/validation";
import { validationErrorState } from "./action-state";

describe("validationErrorState", () => {
  it("agrupa los errores de Zod por campo", () => {
    const result = z
      .object({ name: z.string().min(2), sets: z.number().int() })
      .safeParse({ name: "a", sets: 1.5 });
    if (result.success) throw new Error("se esperaba un error de validación");
    const state = validationErrorState("Revisá los campos", result.error);
    expect(state.status).toBe("error");
    expect(Object.keys(state.fieldErrors ?? {})).toEqual(["name", "sets"]);
  });
});
