"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { getMessages } from "@/i18n";
import { classNames } from "@/shared/lib/class-names";
import { useElementWidth } from "@/shared/ui";
import { buildChartLayout, findNearestIndex, type ChartLayout } from "../chart-layout";
import {
  AXIS_COMPACT_NOTATION_THRESHOLD,
  CHART_ACTIVE_MARKER_RADIUS,
  CHART_DEFAULT_WIDTH,
  CHART_HEIGHT,
  CHART_LABEL_MIN_Y,
  CHART_LABEL_OFFSET,
  CHART_MARKER_RADIUS,
  CHART_MAX_MARKERS,
  CHART_TOOLTIP_EDGE_THRESHOLD,
  CHART_TOOLTIP_FLIP_THRESHOLD,
  CHART_TOOLTIP_GAP,
  CHART_X_LABEL_OFFSET,
  CHART_Y_LABEL_GAP,
} from "../constants";
import {
  formatAxisNumber,
  formatLongDate,
  formatMetricValue,
  formatMonthYear,
  formatShortDate,
} from "../progress-format";
import type { ProgressMetric, ProgressPoint, WeightUnit } from "../progress.types";

const YEAR_LENGTH = 4;
const SERIES_MARKER_CLASSES = "fill-chart-series stroke-surface";
const AXIS_TEXT_CLASSES = "fill-muted text-xs tabular-nums";

interface ProgressChartProps {
  points: ProgressPoint[];
  metric: ProgressMetric;
  unit: WeightUnit | null;
  label: string;
}

function keyToIndex(key: string, current: number, lastIndex: number): number | undefined {
  const targets: Record<string, number> = {
    ArrowLeft: current - 1,
    ArrowDown: current - 1,
    ArrowRight: current + 1,
    ArrowUp: current + 1,
    Home: 0,
    End: lastIndex,
  };
  const target = targets[key];
  return target === undefined ? undefined : Math.min(lastIndex, Math.max(0, target));
}

// La etiqueta del último valor va del lado opuesto a la línea que llega, para no taparla.
function endLabelY(layout: ChartLayout): number {
  const last = layout.positions.at(-1);
  if (!last) return 0;
  const previous = layout.positions.at(-2);
  const lineComesFromBelow = !previous || previous.y >= last.y;
  const above = last.y - CHART_LABEL_OFFSET;
  const below = last.y + CHART_LABEL_OFFSET + CHART_Y_LABEL_GAP;
  if (lineComesFromBelow) return above < CHART_LABEL_MIN_Y ? below : above;
  return below > layout.plot.bottom ? above : below;
}

export function ProgressChart({ points, metric, unit, label }: ProgressChartProps) {
  const { progress } = getMessages();
  const containerRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(containerRef, CHART_DEFAULT_WIDTH);
  const layout = useMemo(() => buildChartLayout(points, width, CHART_HEIGHT), [points, width]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const hintId = useId();

  const lastIndex = points.length - 1;
  const lastPosition = layout.positions[lastIndex];
  const showAllMarkers = points.length <= CHART_MAX_MARKERS;
  const spansYears =
    points[0].date.slice(0, YEAR_LENGTH) !== points[lastIndex].date.slice(0, YEAR_LENGTH);
  const useCompactAxis = (layout.yTicks.at(-1)?.value ?? 0) >= AXIS_COMPACT_NOTATION_THRESHOLD;
  const activePoint = activeIndex === null ? null : points[activeIndex];
  const activePosition = activeIndex === null ? null : layout.positions[activeIndex];
  const formatValue = (value: number) => formatMetricValue(value, metric, unit);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const scale = bounds.width > 0 ? layout.width / bounds.width : 1;
    setActiveIndex(findNearestIndex(layout.positions, (event.clientX - bounds.left) * scale));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const next = keyToIndex(event.key, activeIndex ?? lastIndex, lastIndex);
    if (next === undefined) return;
    event.preventDefault();
    setActiveIndex(next);
  }

  return (
    <div className="space-y-2">
      <div ref={containerRef} className="relative">
        <div
          role="img"
          aria-label={label}
          aria-describedby={hintId}
          tabIndex={0}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setActiveIndex(null)}
          onFocus={() => setActiveIndex(lastIndex)}
          onBlur={() => setActiveIndex(null)}
          onKeyDown={handleKeyDown}
          className="rounded-lg"
        >
          <svg
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            className="block h-auto w-full overflow-visible"
            aria-hidden="true"
          >
            {layout.yTicks.map((tick) => (
              <g key={tick.value}>
                <line
                  x1={layout.plot.left}
                  x2={layout.plot.right}
                  y1={tick.y}
                  y2={tick.y}
                  strokeWidth={1}
                  shapeRendering="crispEdges"
                  className="stroke-chart-grid"
                />
                <text
                  x={layout.plot.left - CHART_Y_LABEL_GAP}
                  y={tick.y}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className={AXIS_TEXT_CLASSES}
                >
                  {formatAxisNumber(tick.value, useCompactAxis)}
                </text>
              </g>
            ))}
            {layout.xTicks.map((tick) => (
              <text
                key={tick.date}
                x={tick.x}
                y={layout.plot.bottom + CHART_X_LABEL_OFFSET}
                textAnchor="middle"
                className={AXIS_TEXT_CLASSES}
              >
                {spansYears ? formatMonthYear(tick.date) : formatShortDate(tick.date)}
              </text>
            ))}
            {activePosition && (
              <line
                x1={activePosition.x}
                x2={activePosition.x}
                y1={layout.plot.top}
                y2={layout.plot.bottom}
                strokeWidth={1}
                shapeRendering="crispEdges"
                className="stroke-muted"
              />
            )}
            <path
              d={layout.linePath}
              fill="none"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              className="stroke-chart-series"
            />
            {layout.positions.map((position, index) =>
              showAllMarkers || index === lastIndex ? (
                <circle
                  key={points[index].date}
                  cx={position.x}
                  cy={position.y}
                  r={CHART_MARKER_RADIUS}
                  strokeWidth={2}
                  className={SERIES_MARKER_CLASSES}
                />
              ) : null,
            )}
            {activePosition && (
              <circle
                cx={activePosition.x}
                cy={activePosition.y}
                r={CHART_ACTIVE_MARKER_RADIUS}
                strokeWidth={2}
                className={SERIES_MARKER_CLASSES}
              />
            )}
            {lastPosition && activeIndex !== lastIndex && (
              <text
                x={lastPosition.x}
                y={endLabelY(layout)}
                textAnchor="end"
                className="fill-foreground text-xs font-semibold"
              >
                {formatValue(points[lastIndex].value)}
              </text>
            )}
          </svg>
        </div>
        {activePoint && activePosition && (
          <div
            className={classNames(
              "border-border bg-surface pointer-events-none absolute z-10 rounded-lg border px-3 py-2 text-sm whitespace-nowrap shadow-md",
              activePosition.x < CHART_TOOLTIP_EDGE_THRESHOLD
                ? "translate-x-0"
                : activePosition.x > layout.width - CHART_TOOLTIP_EDGE_THRESHOLD
                  ? "-translate-x-full"
                  : "-translate-x-1/2",
              activePosition.y > CHART_TOOLTIP_FLIP_THRESHOLD
                ? "-translate-y-full"
                : "translate-y-0",
            )}
            style={{
              left: activePosition.x,
              top:
                activePosition.y > CHART_TOOLTIP_FLIP_THRESHOLD
                  ? activePosition.y - CHART_TOOLTIP_GAP
                  : activePosition.y + CHART_TOOLTIP_GAP,
            }}
          >
            <p className="text-foreground flex items-center gap-2 font-semibold">
              <span className="bg-chart-series h-0.5 w-3 rounded-full" aria-hidden="true" />
              {formatValue(activePoint.value)}
            </p>
            <p className="text-muted">{formatLongDate(activePoint.date)}</p>
          </div>
        )}
      </div>
      <p id={hintId} className="text-muted text-sm">
        {progress.chartKeyboardHint}
      </p>
      <p className="sr-only" aria-live="polite">
        {activePoint
          ? progress.chartPointReadout(
              formatValue(activePoint.value),
              formatLongDate(activePoint.date),
            )
          : ""}
      </p>
    </div>
  );
}
