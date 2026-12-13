import { formatUtcOffset, getTimeZoneOffsetMs } from "@/shared/lib/time-zones";
import { DEFAULT_TIME_ZONE } from "./constants";
import type { TimeZoneOption } from "./profile.types";

// Se agrega la zona guardada por si el motor de Intl la lista con otro nombre (por ejemplo, un alias).
export function buildTimeZoneOptions(
  currentTimeZone: string,
  nowMs: number = Date.now(),
): TimeZoneOption[] {
  const values = new Set([
    ...Intl.supportedValuesOf("timeZone"),
    DEFAULT_TIME_ZONE,
    currentTimeZone,
  ]);
  return [...values]
    .sort((first, second) => first.localeCompare(second))
    .map((value) => ({ value, label: formatTimeZoneLabel(value, nowMs) }));
}

export function formatTimeZoneLabel(timeZone: string, nowMs: number): string {
  const offset = formatUtcOffset(getTimeZoneOffsetMs(nowMs, timeZone));
  return `${timeZone.replaceAll("_", " ")} (${offset})`;
}
