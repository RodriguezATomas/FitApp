import { describe, expect, it } from "vitest";
import {
  exerciseInputSchema,
  newRoutineItemSchema,
  readExerciseFormValues,
  routineItemValuesSchema,
  videoUploadRequestSchema,
} from "./routines.schemas";

const VALID_ID = "a0000000-0000-4000-8000-000000000001";

describe("exerciseInputSchema", () => {
  it("normaliza campos opcionales vacíos a null y quita grupos repetidos", () => {
    const formData = new FormData();
    formData.set("name", "  Sentadilla  ");
    formData.append("muscleGroups", "glutes");
    formData.append("muscleGroups", "glutes");
    formData.set("difficulty", "");
    formData.set("notes", "   ");
    formData.set("videoUrl", "");

    expect(exerciseInputSchema.parse(readExerciseFormValues(formData))).toEqual({
      name: "Sentadilla",
      muscleGroups: ["glutes"],
      difficulty: null,
      notes: null,
      videoUrl: null,
    });
  });

  it("rechaza nombres vacíos, grupos desconocidos y enlaces sin HTTPS", () => {
    const result = exerciseInputSchema.safeParse({
      name: " ",
      muscleGroups: ["wings"],
      difficulty: "expert",
      videoUrl: "http://example.com/video",
    });
    expect(result.success).toBe(false);
    const fields = result.error?.issues.map((issue) => issue.path[0]);
    expect(fields).toEqual(
      expect.arrayContaining(["name", "muscleGroups", "difficulty", "videoUrl"]),
    );
  });
});

describe("routineItemValuesSchema", () => {
  it("convierte números escritos como texto y deja vacíos como null", () => {
    expect(
      routineItemValuesSchema.parse({ sets: "4", repetitions: "", restSeconds: "90", notes: "" }),
    ).toEqual({ sets: 4, repetitions: null, restSeconds: 90, notes: null });
  });

  it.each([
    ["sets", "0"],
    ["sets", "51"],
    ["repetitions", "2.5"],
    ["restSeconds", "-1"],
    ["restSeconds", "3601"],
    ["sets", "abc"],
  ])("rechaza %s = %s", (field, value) => {
    expect(routineItemValuesSchema.safeParse({ [field]: value }).success).toBe(false);
  });

  it("exige elegir un ejercicio al agregarlo a una rutina", () => {
    expect(newRoutineItemSchema.safeParse({ exerciseId: "" }).success).toBe(false);
    expect(newRoutineItemSchema.safeParse({ exerciseId: VALID_ID }).success).toBe(true);
  });
});

describe("videoUploadRequestSchema", () => {
  it("acepta videos permitidos dentro del límite", () => {
    const request = { exerciseId: VALID_ID, mimeType: "video/mp4", size: 1024 };
    expect(videoUploadRequestSchema.safeParse(request).success).toBe(true);
  });

  it("rechaza otros tipos de archivo y tamaños fuera de rango", () => {
    expect(
      videoUploadRequestSchema.safeParse({ exerciseId: VALID_ID, mimeType: "image/png", size: 10 })
        .success,
    ).toBe(false);
    expect(
      videoUploadRequestSchema.safeParse({
        exerciseId: VALID_ID,
        mimeType: "video/webm",
        size: 60 * 1024 * 1024,
      }).success,
    ).toBe(false);
  });
});
