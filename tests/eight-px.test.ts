// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { describe, it, expect } from "vitest";
import { isSpacingViolation } from "../src/policy.js";
import { DEFAULT_POLICY } from "../src/schema.js";

const policy = DEFAULT_POLICY;

const SPACING_PREFIXES_SHORTHAND = [
  "p", "px", "py", "pt", "pr", "pb", "pl", "ps", "pe",
  "m", "mx", "my", "mt", "mr", "mb", "ml", "ms", "me",
  "gap", "gap-x", "gap-y",
  "space-x", "space-y",
  "inset", "inset-x", "inset-y",
  "top", "right", "bottom", "left",
  "w", "h", "size", "basis",
  "min-w", "min-h", "max-w", "max-h",
];

const SPACING_PREFIXES_SCROLL = [
  "scroll-m", "scroll-mx", "scroll-my", "scroll-mt", "scroll-mr",
  "scroll-mb", "scroll-ml",
  "scroll-p", "scroll-px", "scroll-py", "scroll-pt", "scroll-pr",
  "scroll-pb", "scroll-pl",
];

const ALL_SPACING_PREFIXES = [
  ...SPACING_PREFIXES_SHORTHAND,
  ...SPACING_PREFIXES_SCROLL,
];

describe("8px grid — odd integer values are violations across all families", () => {
  const ODD_VALUES = [1, 3, 5, 7, 9, 11, 13, 15, 17, 21, 33];

  for (const prefix of ALL_SPACING_PREFIXES) {
    for (const value of ODD_VALUES) {
      it(`${prefix}-${value} (${value * 4}px) is flagged`, () => {
        expect(isSpacingViolation(`${prefix}-${value}`, policy)).toBe(true);
      });
    }
  }
});

describe("8px grid — even integer values are clean across all families", () => {
  const EVEN_VALUES = [2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64];

  for (const prefix of ALL_SPACING_PREFIXES) {
    for (const value of EVEN_VALUES) {
      it(`${prefix}-${value} (${value * 4}px) is clean`, () => {
        expect(isSpacingViolation(`${prefix}-${value}`, policy)).toBe(false);
      });
    }
  }
});

describe("8px grid — fractional values are always violations", () => {
  const FRACTIONS = ["0.5", "1.5", "2.5", "3.5"];

  for (const frac of FRACTIONS) {
    it(`p-${frac} (${Number(frac) * 4}px) is flagged`, () => {
      expect(isSpacingViolation(`p-${frac}`, policy)).toBe(true);
    });
  }
});

describe("8px grid — zero is always clean", () => {
  for (const prefix of ["p", "m", "gap", "inset", "top"]) {
    it(`${prefix}-0 is clean`, () => {
      expect(isSpacingViolation(`${prefix}-0`, policy)).toBe(false);
    });
  }
});

describe("8px grid — non-numeric suffixes are never spacing violations", () => {
  const NON_NUMERIC = ["px", "auto", "full", "screen", "min", "max", "fit"];

  for (const suffix of NON_NUMERIC) {
    it(`p-${suffix} is not a spacing violation`, () => {
      expect(isSpacingViolation(`p-${suffix}`, policy)).toBe(false);
    });
  }
});

describe("8px grid — negative prefix inherits the violation status of the base value", () => {
  it("-p-1 (negative 4px) is flagged", () => {
    expect(isSpacingViolation("-p-1", policy)).toBe(true);
  });

  it("-m-3 (negative 12px) is flagged", () => {
    expect(isSpacingViolation("-m-3", policy)).toBe(true);
  });

  it("-p-2 (negative 8px) is clean", () => {
    expect(isSpacingViolation("-p-2", policy)).toBe(false);
  });

  it("-m-4 (negative 16px) is clean", () => {
    expect(isSpacingViolation("-m-4", policy)).toBe(false);
  });
});

describe("8px grid — responsive and state variants apply the same rule as their base class", () => {
  const VARIANTS = ["hover", "md", "lg", "dark", "focus", "lg:hover"];

  for (const variant of VARIANTS) {
    it(`${variant}:p-1 is flagged (inherits p-1 violation)`, () => {
      expect(isSpacingViolation(`${variant}:p-1`, policy)).toBe(true);
    });

    it(`${variant}:p-2 is clean (inherits p-2 clean)`, () => {
      expect(isSpacingViolation(`${variant}:p-2`, policy)).toBe(false);
    });
  }
});

describe("8px grid — non-spacing utilities are never spacing violations", () => {
  it.each([
    "flex", "block", "hidden", "relative", "absolute",
    "bg-red-500", "text-blue-300",
    "border", "rounded", "shadow",
  ])("%s is not a spacing violation", (cls) => {
    expect(isSpacingViolation(cls, policy)).toBe(false);
  });
});
