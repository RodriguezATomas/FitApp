import { describe, expect, it } from "vitest";
import { KILOGRAMS_PER_POUND } from "./constants";
import { buildProgressSeries, hasMixedWeightUnits, summarizeProgress } from "./progress-series";
import { parseProgressFilters, rangeStartDate } from "./progress-filters";
import type { ExerciseLog } from "./progress.types";
import { progressPath } from "./routes";

function log(overrides: Partial<ExerciseLog>): ExerciseLog {
  return {
    id: crypto.randomUUID(),
    exerciseId: "a0000000-0000-4000-8000-000000000031",
    performedOn: "2026-12-01",
    weight: 60,
    weightUnit: "kg",
    sets: 3,
    repetitions: 10,
    notes: null,
    ...overrides,
  };
}

const logs = [
  log({ performedOn: "2026-12-01", weight: 60 }),
  log({ performedOn: "2026-12-01", weight: 70, sets: 1, repetitions: 5 }),
  log({ performedOn: "2026-12-05", weight: null, sets: 2, repetitions: 12 }),
  log({ performedOn: "2026-12-08", weight: 160, weightUnit: "lb", sets: 2, repetitions: 5 }),
];

describe("buildProgressSeries", () => {
  it("toma el peso máximo de cada día en la unidad del registro más reciente", () => {
    const series = buildProgressSeries(logs, "topWeight");
    expect(series.unit).toBe("lb");
    expect(series.points.map((point) => point.date)).toEqual(["2026-12-01", "2026-12-08"]);
    expect(series.points[0].value).toBeCloseTo(70 / KILOGRAMS_PER_POUND);
    expect(series.points[1].value).toBe(160);
  });

  it("suma el volumen por día e ignora los registros sin peso", () => {
    const series = buildProgressSeries(logs.slice(0, 3), "volume");
    expect(series.unit).toBe("kg");
    expect(series.points).toEqual([{ date: "2026-12-01", value: 60 * 30 + 70 * 5 }]);
  });

  it("suma las repeticiones de todos los registros", () => {
    const series = buildProgressSeries(logs, "repetitions");
    expect(series.unit).toBeNull();
    expect(series.points.map((point) => point.value)).toEqual([35, 24, 10]);
  });
});

describe("summarizeProgress y unidades", () => {
  it("cuenta días distintos y encuentra el último y el mejor valor", () => {
    const series = buildProgressSeries(logs, "repetitions");
    expect(summarizeProgress(logs, series.points)).toEqual({
      sessionCount: 3,
      latest: { date: "2026-12-08", value: 10 },
      best: { date: "2026-12-01", value: 35 },
    });
  });

  it("detecta registros con unidades mezcladas", () => {
    expect(hasMixedWeightUnits(logs)).toBe(true);
    expect(hasMixedWeightUnits(logs.slice(0, 3))).toBe(false);
  });
});

describe("filtros y rutas", () => {
  it("ignora parámetros inválidos", () => {
    expect(
      parseProgressFilters({ exerciseId: "x", metric: "bmi", range: "7d", page: "-2" }),
    ).toEqual({
      exerciseId: undefined,
      metric: "topWeight",
      range: "all",
      page: 1,
    });
  });

  it("arma la URL omitiendo los valores por defecto", () => {
    const exerciseId = "a0000000-0000-4000-8000-000000000031";
    expect(progressPath({ exerciseId, metric: "topWeight", range: "90d", page: 2 })).toBe(
      `/progress?exerciseId=${exerciseId}&range=90d&page=2`,
    );
    expect(parseProgressFilters({ exerciseId, range: "90d", metric: "volume" }).metric).toBe(
      "volume",
    );
  });

  it("calcula el inicio del período incluyendo hoy", () => {
    expect(rangeStartDate("30d", "2026-12-13")).toBe("2026-11-14");
    expect(rangeStartDate("all", "2026-12-13")).toBeNull();
  });
});
