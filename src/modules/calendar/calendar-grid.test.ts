import { describe, expect, it } from "vitest";
import { parseCalendarFilters } from "./calendar-filters";
import {
  chunkWeeks,
  getAdjacentDates,
  getVisibleRange,
  getWeekdayIndex,
  listDays,
  shiftMonths,
  startOfWeek,
} from "./calendar-grid";
import { calendarPath, newEventPath } from "./routes";

describe("semanas y meses", () => {
  it("la semana empieza el lunes", () => {
    expect(getWeekdayIndex("2026-12-14")).toBe(0);
    expect(getWeekdayIndex("2026-12-13")).toBe(6);
    expect(startOfWeek("2026-12-13")).toBe("2026-12-07");
  });

  it("mueve meses cruzando el cambio de año", () => {
    expect(shiftMonths("2026-12-31", 1)).toBe("2027-01-01");
    expect(shiftMonths("2026-01-15", -1)).toBe("2025-12-01");
  });

  it("la vista mensual cubre semanas completas", () => {
    const range = getVisibleRange("month", "2026-12-13");
    expect(range).toEqual({ firstDate: "2026-11-30", lastDate: "2027-01-03" });
    const weeks = chunkWeeks(listDays(range, "2026-12-13", "2026-12-13"));
    expect(weeks).toHaveLength(5);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks[0][0]).toEqual({ date: "2026-11-30", isToday: false, isInFocusedMonth: false });
    expect(weeks.flat().find((day) => day.isToday)?.date).toBe("2026-12-13");
  });

  it("la vista semanal va de lunes a domingo", () => {
    expect(getVisibleRange("week", "2026-12-16")).toEqual({
      firstDate: "2026-12-14",
      lastDate: "2026-12-20",
    });
  });

  it("no ofrece navegar fuera del rango permitido", () => {
    expect(getAdjacentDates("month", "2000-01-10").previous).toBeNull();
    expect(getAdjacentDates("month", "2100-12-10").next).toBeNull();
    expect(getAdjacentDates("week", "2026-12-16")).toEqual({
      previous: "2026-12-07",
      next: "2026-12-21",
    });
  });
});

describe("filtros y rutas", () => {
  it("usa valores por defecto ante parámetros inválidos", () => {
    expect(parseCalendarFilters({ view: "year", date: "2026-02-30" }, "2026-12-13")).toEqual({
      view: "month",
      date: "2026-12-13",
    });
    expect(parseCalendarFilters({ view: "week", date: "2026-11-02" }, "2026-12-13")).toEqual({
      view: "week",
      date: "2026-11-02",
    });
    expect(parseCalendarFilters({ date: "1999-12-31" }, "2026-12-13").date).toBe("2026-12-13");
  });

  it("arma las rutas omitiendo la vista por defecto", () => {
    expect(calendarPath()).toBe("/calendar");
    expect(calendarPath({ view: "month", date: "2026-12-13" })).toBe("/calendar?date=2026-12-13");
    expect(calendarPath({ view: "week", date: "2026-12-13" })).toBe(
      "/calendar?view=week&date=2026-12-13",
    );
    expect(newEventPath("2026-12-20")).toBe("/calendar/events/new?date=2026-12-20");
  });
});
