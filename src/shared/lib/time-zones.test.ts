import { describe, expect, it } from "vitest";
import {
  getTimeZoneOffsetMs,
  getZonedDateTime,
  isSupportedTimeZone,
  startOfZonedDay,
  zonedDateTimeToInstant,
} from "./time-zones";

const SANTIAGO = "America/Santiago";
const MADRID = "Europe/Madrid";
const BUENOS_AIRES = "America/Argentina/Buenos_Aires";

const toIso = (instantMs: number) => new Date(instantMs).toISOString();

describe("getTimeZoneOffsetMs", () => {
  it("devuelve la diferencia con UTC en cada momento del año", () => {
    expect(getTimeZoneOffsetMs(Date.parse("2026-07-01T12:00:00Z"), MADRID)).toBe(2 * 3_600_000);
    expect(getTimeZoneOffsetMs(Date.parse("2026-12-01T12:00:00Z"), MADRID)).toBe(3_600_000);
    expect(getTimeZoneOffsetMs(Date.parse("2026-07-01T12:00:00Z"), BUENOS_AIRES)).toBe(
      -3 * 3_600_000,
    );
  });
});

describe("zonedDateTimeToInstant", () => {
  it("convierte una hora local común", () => {
    const result = zonedDateTimeToInstant("2026-12-20", "18:30", BUENOS_AIRES);
    expect(result).toEqual({
      instantMs: Date.parse("2026-12-20T21:30:00Z"),
      resolution: "exact",
    });
  });

  it("detecta una hora que no existe porque el reloj se adelantó y la corre hacia adelante", () => {
    const madrid = zonedDateTimeToInstant("2026-03-29", "02:30", MADRID);
    expect(madrid.resolution).toBe("skipped");
    expect(toIso(madrid.instantMs)).toBe("2026-03-29T01:30:00.000Z");
    expect(getZonedDateTime(madrid.instantMs, MADRID)).toEqual({
      date: "2026-03-29",
      time: "03:30",
    });

    const santiago = zonedDateTimeToInstant("2026-09-06", "00:15", SANTIAGO);
    expect(santiago.resolution).toBe("skipped");
    expect(getZonedDateTime(santiago.instantMs, SANTIAGO).time).toBe("01:15");
  });

  it("toma la primera vez de una hora que se repite porque el reloj se atrasó", () => {
    const madrid = zonedDateTimeToInstant("2026-10-25", "02:30", MADRID);
    expect(madrid.resolution).toBe("ambiguous");
    expect(toIso(madrid.instantMs)).toBe("2026-10-25T00:30:00.000Z");

    const santiago = zonedDateTimeToInstant("2026-04-04", "23:30", SANTIAGO);
    expect(santiago.resolution).toBe("ambiguous");
    expect(toIso(santiago.instantMs)).toBe("2026-04-05T02:30:00.000Z");
  });

  it("vuelve a la misma fecha y hora local", () => {
    const { instantMs } = zonedDateTimeToInstant("2026-06-15", "07:05", "Asia/Kolkata");
    expect(getZonedDateTime(instantMs, "Asia/Kolkata")).toEqual({
      date: "2026-06-15",
      time: "07:05",
    });
  });
});

describe("startOfZonedDay", () => {
  it("usa la medianoche local", () => {
    expect(toIso(startOfZonedDay("2026-12-20", BUENOS_AIRES))).toBe("2026-12-20T03:00:00.000Z");
  });

  it("si la medianoche no existe, el día empieza cuando el reloj salta", () => {
    const start = startOfZonedDay("2026-09-06", SANTIAGO);
    expect(getZonedDateTime(start, SANTIAGO)).toEqual({ date: "2026-09-06", time: "01:00" });
    expect(getZonedDateTime(start - 1, SANTIAGO).date).toBe("2026-09-05");
  });
});

describe("isSupportedTimeZone", () => {
  it("acepta zonas IANA y rechaza valores inválidos", () => {
    expect(isSupportedTimeZone(BUENOS_AIRES)).toBe(true);
    expect(isSupportedTimeZone("UTC")).toBe(true);
    expect(isSupportedTimeZone("Marte/Olympus")).toBe(false);
    expect(isSupportedTimeZone("+03:00")).toBe(false);
    expect(isSupportedTimeZone("")).toBe(false);
  });
});
