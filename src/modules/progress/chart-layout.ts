import { daysBetweenIsoDates, shiftIsoDate } from "@/shared/lib/dates";
import {
  CHART_MARGIN,
  CHART_SINGLE_VALUE_PADDING_RATIO,
  CHART_X_TICK_MIN_SPACING,
  CHART_X_TICK_TARGET,
  CHART_Y_TICK_TARGET,
} from "./constants";
import type { ProgressPoint } from "./progress.types";

const NICE_STEP_FACTORS = [1, 2, 2.5, 5, 10] as const;
const COORDINATE_DECIMALS = 10;

export interface ChartPosition {
  x: number;
  y: number;
}

export interface ChartValueTick {
  value: number;
  y: number;
}

export interface ChartDateTick {
  date: string;
  x: number;
}

export interface ChartLayout {
  width: number;
  height: number;
  plot: { left: number; right: number; top: number; bottom: number };
  positions: ChartPosition[];
  yTicks: ChartValueTick[];
  xTicks: ChartDateTick[];
  linePath: string;
}

export function niceStep(rawStep: number): number {
  if (rawStep <= 0 || !Number.isFinite(rawStep)) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const factor = NICE_STEP_FACTORS.find((candidate) => rawStep / magnitude <= candidate) ?? 10;
  return factor * magnitude;
}

// Redondea a la precisión del paso para evitar valores como 0.30000000000000004.
function roundToStep(value: number, step: number): number {
  const decimals = Math.max(0, -Math.floor(Math.log10(step)) + 1);
  return Number(value.toFixed(decimals));
}

export function niceValueTicks(minValue: number, maxValue: number, target = CHART_Y_TICK_TARGET) {
  let low = minValue;
  let high = maxValue;
  if (low === high) {
    const padding = Math.abs(low) * CHART_SINGLE_VALUE_PADDING_RATIO || 1;
    low -= padding;
    high += padding;
  }
  const step = niceStep((high - low) / Math.max(1, target - 1));
  let domainMin = Math.floor(low / step) * step;
  const domainMax = Math.ceil(high / step) * step;
  if (minValue >= 0 && domainMin < 0) domainMin = 0;
  const ticks: number[] = [];
  for (let value = domainMin; value <= domainMax + step / 2; value += step) {
    ticks.push(roundToStep(value, step));
  }
  return { min: ticks[0], max: ticks.at(-1) ?? domainMax, ticks };
}

function pickDateTicks(points: readonly ProgressPoint[], plotWidth: number): string[] {
  const first = points[0].date;
  const last = points.at(-1)?.date ?? first;
  const span = daysBetweenIsoDates(first, last);
  const maxTicks = Math.max(
    2,
    Math.min(CHART_X_TICK_TARGET, Math.floor(plotWidth / CHART_X_TICK_MIN_SPACING) + 1),
  );
  if (span === 0) return [first];
  if (points.length <= maxTicks) return points.map((point) => point.date);
  const dates = new Set<string>();
  for (let index = 0; index < maxTicks; index += 1) {
    dates.add(shiftIsoDate(first, Math.round((index * span) / (maxTicks - 1))));
  }
  return [...dates];
}

function roundCoordinate(value: number): number {
  return Math.round(value * COORDINATE_DECIMALS) / COORDINATE_DECIMALS;
}

export function buildChartLayout(
  points: readonly ProgressPoint[],
  width: number,
  height: number,
): ChartLayout {
  const plot = {
    left: CHART_MARGIN.left,
    right: Math.max(CHART_MARGIN.left + 1, width - CHART_MARGIN.right),
    top: CHART_MARGIN.top,
    bottom: height - CHART_MARGIN.bottom,
  };
  if (points.length === 0) {
    return { width, height, plot, positions: [], yTicks: [], xTicks: [], linePath: "" };
  }
  const values = points.map((point) => point.value);
  const valueScale = niceValueTicks(Math.min(...values), Math.max(...values));
  const firstDate = points[0].date;
  const span = daysBetweenIsoDates(firstDate, points.at(-1)?.date ?? firstDate);
  const plotWidth = plot.right - plot.left;
  const scaleX = (date: string) =>
    roundCoordinate(
      span === 0
        ? plot.left + plotWidth / 2
        : plot.left + (daysBetweenIsoDates(firstDate, date) / span) * plotWidth,
    );
  const scaleY = (value: number) =>
    roundCoordinate(
      plot.bottom -
        ((value - valueScale.min) / (valueScale.max - valueScale.min)) * (plot.bottom - plot.top),
    );
  const positions = points.map((point) => ({ x: scaleX(point.date), y: scaleY(point.value) }));
  return {
    width,
    height,
    plot,
    positions,
    yTicks: valueScale.ticks.map((value) => ({ value, y: scaleY(value) })),
    xTicks: pickDateTicks(points, plotWidth).map((date) => ({ date, x: scaleX(date) })),
    linePath: positions
      .map((position, index) => `${index === 0 ? "M" : "L"}${position.x} ${position.y}`)
      .join(" "),
  };
}

// Búsqueda binaria del punto más cercano en X: las posiciones están ordenadas por fecha.
export function findNearestIndex(positions: readonly ChartPosition[], x: number): number {
  if (positions.length === 0) return -1;
  let low = 0;
  let high = positions.length - 1;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (positions[middle].x < x) low = middle;
    else high = middle;
  }
  return Math.abs(positions[low].x - x) <= Math.abs(positions[high].x - x) ? low : high;
}
