// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { describe, it, expect } from "vitest";
import { isPaletteViolation } from "../src/policy.js";
import { DEFAULT_POLICY } from "../src/schema.js";

const policy = DEFAULT_POLICY;

const PALETTE_PREFIXES = [
  "bg", "text", "border", "ring", "outline", "divide",
  "from", "via", "to", "accent", "caret", "fill", "stroke",
  "shadow", "decoration", "placeholder",
];

const TAILWIND_SHADE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

describe("palette — all prefixes flag numeric-shade references", () => {
  for (const prefix of PALETTE_PREFIXES) {
    it(`${prefix}-red-500 is a raw-palette violation`, () => {
      expect(isPaletteViolation(`${prefix}-red-500`, policy)).toBe(true);
    });
  }
});

describe("palette — all Tailwind shade steps are detected across a representative prefix", () => {
  for (const shade of TAILWIND_SHADE_STEPS) {
    it(`bg-slate-${shade} is a raw-palette violation`, () => {
      expect(isPaletteViolation(`bg-slate-${shade}`, policy)).toBe(true);
    });
  }
});

describe("palette — semantic (no numeric shade) color tokens are clean", () => {
  it.each([
    "bg-primary",
    "bg-secondary",
    "bg-foreground",
    "bg-background",
    "bg-muted",
    "bg-card",
    "bg-popover",
    "bg-destructive",
    "bg-accent",
    "bg-input",
    "bg-ring",
    "bg-border",
    "text-foreground",
    "text-primary",
    "text-muted",
    "border-input",
    "border-ring",
    "ring-ring",
  ])("%s is clean (semantic token)", (cls) => {
    expect(isPaletteViolation(cls, policy)).toBe(false);
  });
});

describe("palette — responsive and state variants flag the same as their base", () => {
  it.each(["hover:bg-red-500", "dark:bg-red-500", "md:text-blue-400", "focus:ring-red-500"])(
    "%s is a raw-palette violation",
    (cls) => {
      expect(isPaletteViolation(cls, policy)).toBe(true);
    },
  );
});

describe("palette — non-palette utilities are never palette violations", () => {
  it.each(["p-1", "p-2", "flex", "block", "hidden", "w-full", "h-screen"])(
    "%s is not a palette violation",
    (cls) => {
      expect(isPaletteViolation(cls, policy)).toBe(false);
    },
  );
});

describe("palette — numeric-shade shape with non-palette prefix is clean", () => {
  // Tokens matching /^[a-z]+-[a-z]+-\d+$/ but whose leading segment is not a
  // recognised palette prefix exhaust the prefix loop and return false.
  it.each(["cursor-red-500", "animate-blue-300", "grid-gray-100", "list-slate-900"])(
    "%s has a numeric shade but is not a palette utility — clean",
    (cls) => {
      expect(isPaletteViolation(cls, policy)).toBe(false);
    },
  );
});
