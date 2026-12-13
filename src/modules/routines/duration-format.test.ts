import { describe, expect, it } from "vitest";
import { formatRestDuration } from "./duration-format";

describe("formatRestDuration", () => {
  it.each([
    [0, "0 s"],
    [45, "45 s"],
    [60, "1 min"],
    [90, "1 min 30 s"],
    [3600, "60 min"],
  ])("formatea %i segundos como %s", (seconds, expected) => {
    expect(formatRestDuration(seconds)).toBe(expected);
  });
});
