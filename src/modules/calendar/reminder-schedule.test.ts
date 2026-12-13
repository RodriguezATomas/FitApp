import { describe, expect, it } from "vitest";
import type { ActiveReminder } from "./calendar.types";
import {
  activeRemindersResponseSchema,
  appendNotifiedKeys,
  getDueReminders,
  getNextReminderChangeMs,
  getReminderKey,
  selectNewReminders,
} from "./reminder-schedule";

const reminder = (eventId: string, remindAt: string, endsAt: string): ActiveReminder => ({
  eventId,
  title: "Clase",
  startsAt: endsAt,
  endsAt,
  remindAt,
});

const NOW = Date.parse("2026-12-20T20:00:00Z");
const due = reminder("a", "2026-12-20T19:30:00Z", "2026-12-20T21:00:00Z");
const upcoming = reminder("b", "2026-12-20T20:10:00Z", "2026-12-20T22:00:00Z");
const finished = reminder("c", "2026-12-20T18:00:00Z", "2026-12-20T19:00:00Z");

describe("recordatorios", () => {
  it("muestra solo los que llegaron y cuyo evento no terminó", () => {
    expect(getDueReminders([due, upcoming, finished], NOW)).toEqual([due]);
  });

  it("calcula el próximo cambio de la lista", () => {
    expect(getNextReminderChangeMs([due, upcoming], NOW)).toBe(Date.parse(upcoming.remindAt));
    expect(getNextReminderChangeMs([finished], NOW)).toBeNull();
  });

  it("no repite avisos ya mostrados en este dispositivo", () => {
    expect(selectNewReminders([due, upcoming], [getReminderKey(due)])).toEqual([upcoming]);
  });

  it("un cambio de horario genera un aviso nuevo", () => {
    const moved = { ...due, remindAt: "2026-12-20T19:45:00Z" };
    expect(getReminderKey(moved)).not.toBe(getReminderKey(due));
  });

  it("guarda una cantidad acotada de avisos mostrados", () => {
    expect(appendNotifiedKeys(["a", "b", "c"], ["b", "d"], 3)).toEqual(["c", "b", "d"]);
  });

  it("valida la respuesta de la API", () => {
    expect(activeRemindersResponseSchema.safeParse({ reminders: [{ eventId: "x" }] }).success).toBe(
      false,
    );
    expect(
      activeRemindersResponseSchema.safeParse({
        reminders: [
          {
            ...due,
            eventId: "a4000000-0000-4000-8000-000000000001",
            startsAt: "2026-12-20T21:00:00+00:00",
          },
        ],
      }).success,
    ).toBe(true);
  });
});
