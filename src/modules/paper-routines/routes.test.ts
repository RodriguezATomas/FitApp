import { describe, expect, it } from "vitest";
import { formatFileSize, formatRoutineDate } from "./paper-routine-format";
import { paperRoutineEditPath, paperRoutinesPath, readPageParam } from "./routes";

describe("rutas y formato", () => {
  it("arma las rutas y omite la primera página", () => {
    expect(paperRoutinesPath()).toBe("/paper-routines");
    expect(paperRoutinesPath(3)).toBe("/paper-routines?page=3");
    expect(paperRoutineEditPath("abc")).toBe("/paper-routines/abc/edit");
  });

  it("vuelve a la primera página ante valores inválidos", () => {
    expect(readPageParam("4")).toBe(4);
    for (const value of [undefined, "0", "-2", "2.5", "abc", ["x"]]) {
      expect(readPageParam(value)).toBe(1);
    }
  });

  it("formatea fechas sin cambiar de día y tamaños legibles", () => {
    expect(formatRoutineDate("2026-12-01")).toBe("1 de diciembre de 2026");
    expect(formatFileSize(1536 * 1024)).toBe("1,5 MB");
    expect(formatFileSize(300 * 1024)).toBe("300 kB");
  });
});
