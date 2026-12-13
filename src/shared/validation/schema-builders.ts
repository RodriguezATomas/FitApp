import { getMessages } from "@/i18n";
import { z } from "./zod";

const DECIMAL_COMMA = ",";
const DECIMAL_POINT = ".";
const DECIMAL_TOLERANCE = 1e-9;
const { common } = getMessages();

export function isBlank(value: unknown): boolean {
  return value === undefined || value === null || String(value).trim() === "";
}

function parseNumber(value: unknown): number {
  return Number(String(value).trim().replace(DECIMAL_COMMA, DECIMAL_POINT));
}

function hasAtMostDecimals(value: number, maxDecimals: number): boolean {
  const scaled = value * 10 ** maxDecimals;
  return Math.abs(scaled - Math.round(scaled)) < DECIMAL_TOLERANCE * Math.max(1, Math.abs(scaled));
}

// Un campo vacío llega como undefined: se informa como obligatorio, no como fuera de rango.
const numberWithMessage = (rangeMessage: string) =>
  z.number({ error: (issue) => (issue.input === undefined ? common.requiredField : rangeMessage) });

const integerInRange = (min: number, max: number) => {
  const rangeMessage = common.integerOutOfRange(min, max);
  return numberWithMessage(rangeMessage)
    .int({ error: rangeMessage })
    .min(min, { error: rangeMessage })
    .max(max, { error: rangeMessage });
};

const decimalInRange = (minExclusive: number, max: number, maxDecimals: number) => {
  const rangeMessage = common.decimalOutOfRange(minExclusive, max);
  return numberWithMessage(rangeMessage)
    .gt(minExclusive, { error: rangeMessage })
    .max(max, { error: rangeMessage })
    .refine((value) => hasAtMostDecimals(value, maxDecimals), {
      error: common.tooManyDecimals(maxDecimals),
    });
};

export const requiredText = (maxLength: number) =>
  z
    .string({ error: common.requiredField })
    .trim()
    .min(1, { error: common.requiredField })
    .max(maxLength, { error: common.textTooLong(maxLength) });

export const optionalText = (maxLength: number) =>
  z.preprocess(
    (value) => (isBlank(value) ? null : String(value).trim()),
    z
      .string()
      .max(maxLength, { error: common.textTooLong(maxLength) })
      .nullable(),
  );

export const requiredInteger = (min: number, max: number) =>
  z.preprocess(
    (value) => (isBlank(value) ? undefined : parseNumber(value)),
    integerInRange(min, max),
  );

export const optionalInteger = (min: number, max: number) =>
  z.preprocess(
    (value) => (isBlank(value) ? null : parseNumber(value)),
    integerInRange(min, max).nullable(),
  );

// Acepta coma o punto decimal y limita los decimales a los que guarda la base.
export const optionalDecimal = (minExclusive: number, max: number, maxDecimals: number) =>
  z.preprocess(
    (value) => (isBlank(value) ? null : parseNumber(value)),
    decimalInRange(minExclusive, max, maxDecimals).nullable(),
  );
