import { describe, expect, it } from "vitest";
import { getEventDurationMinutes, toEventFormValues, withCurrentOption } from "./calendar-events";
import { formatTimeRange, formatWeekTitle } from "./calendar-format";
import { createCalendarEventSchema } from "./calendar.schemas";
import type { CalendarEvent } from "./calendar.types";

const BUENOS_AIRES = "America/Argentina/Buenos_Aires";
const validValues = {
  title: "  Clase de spinning ",
  date: "2026-12-20",
  startTime: "18:30",
  durationMinutes: "90",
  location: "",
  routineId: "",
  reminderMinutesBefore: "30",
  notes: "",
};

describe("createCalendarEventSchema", () => {
  it("convierte la hora local en instantes UTC", () => {
    const result = createCalendarEventSchema(BUENOS_AIRES).parse(validValues);
    expect(result).toEqual({
      title: "Clase de spinning",
      startsAt: "2026-12-20T21:30:00.000Z",
      endsAt: "2026-12-20T23:00:00.000Z",
      location: null,
      routineId: null,
      reminderMinutesBefore: 30,
      notes: null,
    });
  });

  it("rechaza una hora que no existe por el cambio de horario", () => {
    const result = createCalendarEventSchema("Europe/Madrid").safeParse({
      ...validValues,
      date: "2026-03-29",
      startTime: "02:30",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["startTime"]);
  });

  it("valida fecha, hora, duración y anticipación", () => {
    const result = createCalendarEventSchema(BUENOS_AIRES).safeParse({
      ...validValues,
      title: "",
      date: "2026-02-30",
      startTime: "25:00",
      durationMinutes: "2000",
      reminderMinutesBefore: "-5",
      routineId: "otra-rutina",
    });
    const fields = result.error?.issues.map((issue) => issue.path[0]).sort();
    expect(fields).toEqual([
      "date",
      "durationMinutes",
      "reminderMinutesBefore",
      "routineId",
      "startTime",
      "title",
    ]);
  });
});

const event: CalendarEvent = {
  id: "a4000000-0000-4000-8000-000000000001",
  title: "Pileta",
  startsAt: "2026-12-21T02:30:00.000Z",
  endsAt: "2026-12-21T04:00:00.000Z",
  location: null,
  notes: null,
  status: "pending",
  routineId: null,
  routineName: null,
  reminderMinutesBefore: 45,
};

describe("formularios y formato", () => {
  it("prepara los valores para editar en la zona horaria del perfil", () => {
    expect(toEventFormValues(event, BUENOS_AIRES)).toMatchObject({
      date: "2026-12-20",
      startTime: "23:30",
      durationMinutes: 90,
      reminderMinutesBefore: "45",
    });
    expect(getEventDurationMinutes(event)).toBe(90);
  });

  it("conserva un valor guardado que no está entre las opciones", () => {
    expect(withCurrentOption([15, 30, 60], 45)).toEqual([15, 30, 45, 60]);
    expect(withCurrentOption([15, 30], null)).toEqual([15, 30]);
  });

  it("indica cuando un evento termina al día siguiente", () => {
    expect(formatTimeRange(event.startsAt, event.endsAt, BUENOS_AIRES)).toBe(
      "23:30 – 01:00 del día siguiente",
    );
    expect(formatTimeRange(event.startsAt, event.endsAt, "UTC")).toBe("02:30 – 04:00");
  });

  it("titula la semana según los meses que abarca", () => {
    expect(formatWeekTitle({ firstDate: "2026-12-07", lastDate: "2026-12-13" })).toBe(
      "Semana del 7 al 13 de diciembre de 2026",
    );
    expect(formatWeekTitle({ firstDate: "2026-11-30", lastDate: "2026-12-06" })).toBe(
      "Semana del 30 de noviembre al 6 de diciembre de 2026",
    );
    expect(formatWeekTitle({ firstDate: "2026-12-28", lastDate: "2027-01-03" })).toBe(
      "Semana del 28 de diciembre de 2026 al 3 de enero de 2027",
    );
  });
});
