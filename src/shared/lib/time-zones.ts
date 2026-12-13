import { isoDateToUtcTime } from "./dates";
import {
  MILLISECONDS_PER_DAY,
  MILLISECONDS_PER_HOUR,
  MILLISECONDS_PER_MINUTE,
  MILLISECONDS_PER_SECOND,
  MINUTES_PER_HOUR,
} from "./time-constants";

const WALL_CLOCK_LOCALE = "en-US";
const TIME_ZONE_MAX_LENGTH = 64;
const TIME_ZONE_NAME_PATTERN = /^[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+)*$/;

export const TIME_OF_DAY_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

// "skipped": la hora no existe ese día porque el reloj se adelantó; "ambiguous": ocurre dos veces porque se atrasó.
export type ZonedTimeResolution = "exact" | "ambiguous" | "skipped";

export interface ZonedInstant {
  instantMs: number;
  resolution: ZonedTimeResolution;
}

export interface ZonedDateTime {
  date: string;
  time: string;
}

interface WallClock {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const wallClockFormatters = new Map<string, Intl.DateTimeFormat>();

function getWallClockFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = wallClockFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(WALL_CLOCK_LOCALE, {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    wallClockFormatters.set(timeZone, formatter);
  }
  return formatter;
}

function readWallClock(instantMs: number, timeZone: string): WallClock {
  const parts = getWallClockFormatter(timeZone).formatToParts(instantMs);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: read("hour"),
    minute: read("minute"),
    second: read("second"),
  };
}

const padTwoDigits = (value: number) => String(value).padStart(2, "0");

export function isSupportedTimeZone(timeZone: string): boolean {
  if (timeZone.length > TIME_ZONE_MAX_LENGTH || !TIME_ZONE_NAME_PATTERN.test(timeZone)) {
    return false;
  }
  try {
    getWallClockFormatter(timeZone);
    return true;
  } catch {
    return false;
  }
}

// Diferencia entre la hora local y UTC en ese instante (positiva al este de Greenwich).
export function getTimeZoneOffsetMs(instantMs: number, timeZone: string): number {
  const wholeSecondMs = Math.floor(instantMs / MILLISECONDS_PER_SECOND) * MILLISECONDS_PER_SECOND;
  const wall = readWallClock(wholeSecondMs, timeZone);
  const wallAsUtc = Date.UTC(
    wall.year,
    wall.month - 1,
    wall.day,
    wall.hour,
    wall.minute,
    wall.second,
  );
  return wallAsUtc - wholeSecondMs;
}

export function getZonedDateTime(instantMs: number, timeZone: string): ZonedDateTime {
  const wall = readWallClock(instantMs, timeZone);
  return {
    date: `${wall.year}-${padTwoDigits(wall.month)}-${padTwoDigits(wall.day)}`,
    time: `${padTwoDigits(wall.hour)}:${padTwoDigits(wall.minute)}`,
  };
}

// Igual que la opción "compatible" de Temporal: una hora repetida toma la primera vez y una omitida se corre hacia adelante.
export function zonedDateTimeToInstant(
  isoDate: string,
  timeOfDay: string,
  timeZone: string,
): ZonedInstant {
  const [hours, minutes] = timeOfDay.split(":").map(Number);
  const wallAsUtc =
    isoDateToUtcTime(isoDate) + hours * MILLISECONDS_PER_HOUR + minutes * MILLISECONDS_PER_MINUTE;
  const offsetBefore = getTimeZoneOffsetMs(wallAsUtc - MILLISECONDS_PER_DAY, timeZone);
  const offsetAfter = getTimeZoneOffsetMs(wallAsUtc + MILLISECONDS_PER_DAY, timeZone);
  const validInstants = [...new Set([offsetBefore, offsetAfter])]
    .map((offset) => wallAsUtc - offset)
    .filter((instantMs) => wallAsUtc - instantMs === getTimeZoneOffsetMs(instantMs, timeZone))
    .sort((first, second) => first - second);

  if (validInstants.length === 0) {
    return { instantMs: wallAsUtc - offsetBefore, resolution: "skipped" };
  }
  return {
    instantMs: validInstants[0],
    resolution: validInstants.length > 1 ? "ambiguous" : "exact",
  };
}

// Primer instante del día local: si la medianoche no existe por el cambio de horario, es la hora en que empieza el día.
export function startOfZonedDay(isoDate: string, timeZone: string): number {
  return zonedDateTimeToInstant(isoDate, "00:00", timeZone).instantMs;
}

// Usa el signo menos tipográfico para que los lectores de pantalla lo lean como "menos".
export function formatUtcOffset(offsetMs: number): string {
  const totalMinutes = Math.round(Math.abs(offsetMs) / MILLISECONDS_PER_MINUTE);
  const sign = offsetMs < 0 ? "\u2212" : "+";
  const hours = padTwoDigits(Math.floor(totalMinutes / MINUTES_PER_HOUR));
  const minutes = padTwoDigits(totalMinutes % MINUTES_PER_HOUR);
  return `UTC${sign}${hours}:${minutes}`;
}
