// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { describe, it, expect } from "vitest";
import { isPaletteViolation } from "../src/policy.js";
import { GridPolicySchema } from "../src/schema.js";

describe("paletteAllowedTokens — exempts explicitly listed raw-palette refs", () => {
  const policy = GridPolicySchema.parse({
    unit: 8,
    paletteAllowedTokens: ["bg-red-500", "text-accent-600"],
  });

  it("bg-red-500 is clean when explicitly allowed", () => {
    expect(isPaletteViolation("bg-red-500", policy)).toBe(false);
  });

  it("text-accent-600 is clean when explicitly allowed", () => {
    expect(isPaletteViolation("text-accent-600", policy)).toBe(false);
  });
});

describe("paletteAllowedTokens — does not exempt unlisted raw-palette refs", () => {
  const policy = GridPolicySchema.parse({
    unit: 8,
    paletteAllowedTokens: ["bg-red-500"],
  });

  it("bg-blue-300 is still flagged when not in allowlist", () => {
    expect(isPaletteViolation("bg-blue-300", policy)).toBe(true);
  });

  it("text-red-500 (different prefix) is still flagged when not in allowlist", () => {
    expect(isPaletteViolation("text-red-500", policy)).toBe(true);
  });
});

describe("paletteAllowedTokens — exemption covers responsive and state variants", () => {
  const policy = GridPolicySchema.parse({
    unit: 8,
    paletteAllowedTokens: ["bg-red-500"],
  });

  it.each(["hover:bg-red-500", "dark:bg-red-500", "md:bg-red-500", "focus:bg-red-500"])(
    "%s is clean because base bg-red-500 is allowed",
    (cls) => {
      expect(isPaletteViolation(cls, policy)).toBe(false);
    },
  );
});

describe("paletteAllowedTokens — semantic color tokens are clean regardless of allowlist", () => {
  const emptyPolicy = GridPolicySchema.parse({ unit: 8 });

  it.each(["bg-primary", "text-foreground", "border-input", "ring-ring"])(
    "%s is always clean (no numeric shade)",
    (cls) => {
      expect(isPaletteViolation(cls, emptyPolicy)).toBe(false);
    },
  );
});
