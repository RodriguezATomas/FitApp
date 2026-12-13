import { describe, expect, it } from "vitest";
import { buildChartLayout, findNearestIndex, niceStep, niceValueTicks } from "./chart-layout";
import { CHART_MARGIN } from "./constants";

describe("niceStep", () => {
  it("redondea a pasos legibles", () => {
    expect(niceStep(0.7)).toBe(1);
    expect(niceStep(1.8)).toBe(2);
    expect(niceStep(2.3)).toBe(2.5);
    expect(niceStep(37)).toBe(50);
  });
});

describe("niceValueTicks", () => {
  it("abarca los valores con marcas redondas", () => {
    expect(niceValueTicks(61, 67.5).ticks).toEqual([60, 62, 64, 66, 68]);
  });

  it("agrega margen cuando todos los valores son iguales y no baja de cero", () => {
    const scale = niceValueTicks(0.5, 0.5);
    expect(scale.min).toBeGreaterThanOrEqual(0);
    expect(scale.max).toBeGreaterThan(0.5);
  });

  it("evita errores de redondeo en pasos decimales", () => {
    expect(niceValueTicks(0.1, 0.4).ticks).toEqual([0.1, 0.2, 0.3, 0.4]);
  });
});

describe("buildChartLayout", () => {
  const points = [
    { date: "2026-01-01", value: 60 },
    { date: "2026-01-11", value: 65 },
    { date: "2026-01-21", value: 62.5 },
  ];

  it("ubica las fechas en proporción a los días transcurridos", () => {
    const layout = buildChartLayout(points, 640, 280);
    const [first, middle, last] = layout.positions;
    expect(first.x).toBe(CHART_MARGIN.left);
    expect(last.x).toBe(640 - CHART_MARGIN.right);
    expect(middle.x).toBeCloseTo((first.x + last.x) / 2, 0);
    expect(middle.y).toBeLessThan(first.y);
    expect(layout.linePath.startsWith(`M${first.x} ${first.y}`)).toBe(true);
  });

  it("centra un único punto", () => {
    const layout = buildChartLayout([points[0]], 640, 280);
    expect(layout.positions[0].x).toBe((CHART_MARGIN.left + 640 - CHART_MARGIN.right) / 2);
    expect(layout.xTicks).toHaveLength(1);
  });

  it("no genera marcas sin datos", () => {
    expect(buildChartLayout([], 640, 280).positions).toEqual([]);
  });
});

describe("findNearestIndex", () => {
  it("elige el punto más cercano al puntero", () => {
    const positions = [
      { x: 10, y: 0 },
      { x: 50, y: 0 },
      { x: 90, y: 0 },
    ];
    expect(findNearestIndex(positions, 0)).toBe(0);
    expect(findNearestIndex(positions, 69)).toBe(1);
    expect(findNearestIndex(positions, 71)).toBe(2);
    expect(findNearestIndex([], 5)).toBe(-1);
  });
});
