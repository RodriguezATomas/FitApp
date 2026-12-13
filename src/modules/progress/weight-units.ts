import { KILOGRAMS_PER_POUND } from "./constants";
import type { WeightUnit } from "./progress.types";

export function convertWeight(value: number, from: WeightUnit, to: WeightUnit): number {
  if (from === to) return value;
  return from === "lb" ? value * KILOGRAMS_PER_POUND : value / KILOGRAMS_PER_POUND;
}
