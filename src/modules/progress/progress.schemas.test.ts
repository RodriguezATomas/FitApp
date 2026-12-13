import { describe, expect, it } from "vitest";
import { createNewExerciseLogSchema } from "./progress.schemas";

const TODAY = "2026-12-13";
const EXERCISE_ID = "a0000000-0000-4000-8000-000000000031";
const schema = createNewExerciseLogSchema(TODAY);

function parse(overrides: Record<string, string>) {
  return schema.safeParse({
    exerciseId: EXERCISE_ID,
    performedOn: TODAY,
    weight: "62,5",
    weightUnit: "kg",
    sets: "4",
    repetitions: "8",
    notes: "",
    ...overrides,
  });
}

function errorsFor(overrides: Record<string, string>, field: string) {
  const result = parse(overrides);
  return result.success ? [] : result.error.issues.filter((issue) => issue.path[0] === field);
}

describe("createNewExerciseLogSchema", () => {
  it("acepta coma decimal y deja el peso y las notas vacíos como null", () => {
    expect(parse({}).data).toMatchObject({ weight: 62.5, sets: 4, repetitions: 8, notes: null });
    expect(parse({ weight: " " }).data?.weight).toBeNull();
  });

  it("rechaza fechas futuras, inexistentes o anteriores al 2000", () => {
    expect(errorsFor({ performedOn: "2026-12-14" }, "performedOn")).toHaveLength(1);
    expect(errorsFor({ performedOn: "2026-02-30" }, "performedOn")).toHaveLength(1);
    expect(errorsFor({ performedOn: "1999-12-31" }, "performedOn")).toHaveLength(1);
  });

  it("informa un solo error claro cuando la fecha falta", () => {
    const [issue] = errorsFor({ performedOn: "" }, "performedOn");
    expect(issue.message).toBe("Completá este campo.");
  });

  it("rechaza pesos fuera de rango o con más de dos decimales", () => {
    expect(errorsFor({ weight: "0" }, "weight")).toHaveLength(1);
    expect(errorsFor({ weight: "2000.5" }, "weight")).toHaveLength(1);
    expect(errorsFor({ weight: "10.125" }, "weight")).toHaveLength(1);
    expect(errorsFor({ weight: "10.15" }, "weight")).toHaveLength(0);
  });

  it("exige series y repeticiones enteras", () => {
    expect(errorsFor({ sets: "" }, "sets")[0]?.message).toBe("Completá este campo.");
    expect(errorsFor({ repetitions: "2.5" }, "repetitions")).toHaveLength(1);
    expect(errorsFor({ weightUnit: "stone" }, "weightUnit")).toHaveLength(1);
  });
});
