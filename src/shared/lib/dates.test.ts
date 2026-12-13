import { describe, expect, it } from "vitest";
import { daysBetweenIsoDates, getTodayInTimeZone, isValidIsoDate, shiftIsoDate } from "./dates";

describe("getTodayInTimeZone", () => {
  const instant = new Date("2026-03-01T02:30:00Z");

  it("usa la fecha local de la zona horaria indicada", () => {
    expect(getTodayInTimeZone("UTC", instant)).toBe("2026-03-01");
    expect(getTodayInTimeZone("America/Argentina/Buenos_Aires", instant)).toBe("2026-02-28");
    expect(getTodayInTimeZone("Asia/Tokyo", instant)).toBe("2026-03-01");
  });
});

describe("isValidIsoDate", () => {
  it("acepta fechas reales en formato AAAA-MM-DD", () => {
    expect(isValidIsoDate("2024-02-29")).toBe(true);
  });

  it("rechaza fechas inexistentes o con otro formato", () => {
    expect(isValidIsoDate("2026-02-29")).toBe(false);
    expect(isValidIsoDate("2026-13-01")).toBe(false);
    expect(isValidIsoDate("01/02/2026")).toBe(false);
  });
});

describe("shiftIsoDate y daysBetweenIsoDates", () => {
  it("cruzan meses, años y cambios de horario sin perder días", () => {
    expect(shiftIsoDate("2026-01-01", -1)).toBe("2025-12-31");
    expect(shiftIsoDate("2026-03-28", 2)).toBe("2026-03-30");
    expect(daysBetweenIsoDates("2026-03-01", "2026-04-01")).toBe(31);
    expect(daysBetweenIsoDates("2026-04-01", "2026-03-01")).toBe(-31);
  });
});
