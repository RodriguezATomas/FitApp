import { describe, expect, it } from "vitest";
import { IMAGE_MAX_BYTES } from "./constants";
import {
  newPaperRoutineSchema,
  paperRoutineDetailsSchema,
  readNewPaperRoutineValues,
} from "./paper-routines.schemas";

const imageFile = (size: number, type = "image/jpeg") =>
  new File([new Uint8Array(size)], "rutina.jpg", { type });

function fieldErrors(values: unknown) {
  const result = newPaperRoutineSchema.safeParse(values);
  return result.error?.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`) ?? [];
}

describe("paperRoutineDetailsSchema", () => {
  it("acepta título y fecha y recorta espacios", () => {
    expect(
      paperRoutineDetailsSchema.parse({ title: "  Piernas ", routineDate: "2026-12-13" }),
    ).toEqual({ title: "Piernas", routineDate: "2026-12-13" });
  });

  it("rechaza fechas inválidas o fuera de rango", () => {
    for (const routineDate of ["2026-02-30", "1999-12-31", "2101-01-01", ""]) {
      expect(paperRoutineDetailsSchema.safeParse({ title: "Piernas", routineDate }).success).toBe(
        false,
      );
    }
  });
});

describe("newPaperRoutineSchema", () => {
  const details = { title: "Piernas", routineDate: "2026-12-13" };

  it("acepta una imagen permitida dentro del límite", () => {
    expect(newPaperRoutineSchema.safeParse({ ...details, image: imageFile(1024) }).success).toBe(
      true,
    );
  });

  it("explica por qué rechaza la imagen", () => {
    expect(fieldErrors({ ...details, image: imageFile(0) })).toEqual(["image: Elegí una imagen."]);
    expect(fieldErrors({ ...details, image: imageFile(10, "image/gif") })).toEqual([
      "image: Elegí una imagen JPG, PNG o WebP.",
    ]);
    expect(fieldErrors({ ...details, image: imageFile(IMAGE_MAX_BYTES + 1) })).toEqual([
      "image: La imagen supera los 10 MB. Elegí una más liviana.",
    ]);
    expect(fieldErrors({ ...details, image: "rutina.jpg" })).toEqual(["image: Elegí una imagen."]);
  });

  it("lee el archivo junto con los campos de texto", () => {
    const formData = new FormData();
    formData.set("title", "Piernas");
    formData.set("image", imageFile(5));
    const values = readNewPaperRoutineValues(formData);
    expect(values.title).toBe("Piernas");
    expect(values.image).toBeInstanceOf(File);
  });
});
