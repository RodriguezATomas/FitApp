import { DEFAULT_INTL_LOCALE, getMessages } from "@/i18n";
import { isoDateToUtcTime } from "@/shared/lib/dates";
import { METRIC_MAX_FRACTION_DIGITS, TABLE_WEIGHT_MAX_FRACTION_DIGITS } from "./constants";
import type { ProgressMetric, WeightUnit } from "./progress.types";

// Las fechas sin hora se formatean en UTC para que se vean igual en cualquier zona horaria.
const SHORT_DATE_FORMAT = new Intl.DateTimeFormat(DEFAULT_INTL_LOCALE, {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const SHORT_DATE_WITH_YEAR_FORMAT = new Intl.DateTimeFormat(DEFAULT_INTL_LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const MONTH_YEAR_FORMAT = new Intl.DateTimeFormat(DEFAULT_INTL_LOCALE, {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const LONG_DATE_FORMAT = new Intl.DateTimeFormat(DEFAULT_INTL_LOCALE, {
  dateStyle: "long",
  timeZone: "UTC",
});
const METRIC_NUMBER_FORMAT = new Intl.NumberFormat(DEFAULT_INTL_LOCALE, {
  maximumFractionDigits: METRIC_MAX_FRACTION_DIGITS,
});
const COMPACT_NUMBER_FORMAT = new Intl.NumberFormat(DEFAULT_INTL_LOCALE, {
  notation: "compact",
  maximumFractionDigits: METRIC_MAX_FRACTION_DIGITS,
});
const WEIGHT_NUMBER_FORMAT = new Intl.NumberFormat(DEFAULT_INTL_LOCALE, {
  maximumFractionDigits: TABLE_WEIGHT_MAX_FRACTION_DIGITS,
});

export function formatShortDate(isoDate: string): string {
  return SHORT_DATE_FORMAT.format(isoDateToUtcTime(isoDate));
}

export function formatShortDateWithYear(isoDate: string): string {
  return SHORT_DATE_WITH_YEAR_FORMAT.format(isoDateToUtcTime(isoDate));
}

export function formatMonthYear(isoDate: string): string {
  return MONTH_YEAR_FORMAT.format(isoDateToUtcTime(isoDate));
}

export function formatLongDate(isoDate: string): string {
  return LONG_DATE_FORMAT.format(isoDateToUtcTime(isoDate));
}

// El eje usa notación compacta cuando llega a 10.000, para que las marcas entren en el margen.
export function formatAxisNumber(value: number, useCompactNotation: boolean): string {
  return (useCompactNotation ? COMPACT_NUMBER_FORMAT : METRIC_NUMBER_FORMAT).format(value);
}

export function formatWeight(weight: number, unit: WeightUnit): string {
  return `${WEIGHT_NUMBER_FORMAT.format(weight)} ${unit}`;
}

export function formatMetricValue(
  value: number,
  metric: ProgressMetric,
  unit: WeightUnit | null,
): string {
  const suffix = metric === "repetitions" || !unit ? getMessages().progress.repetitionsUnit : unit;
  return `${METRIC_NUMBER_FORMAT.format(value)} ${suffix}`;
}
