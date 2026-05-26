// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { describe, it, expect } from "vitest";
import { classifyViolation, violationMessage } from "../src/policy.js";
import { DEFAULT_POLICY, GridPolicySchema } from "../src/schema.js";

describe("classifyViolation — returns null for clean tokens", () => {
  it.each([
    "p-2", "m-4", "flex", "block", "bg-primary", "text-foreground", "p-0",
    // Tokens matching the numeric-shade shape but with non-palette prefixes
    // exhaust the palette-prefix loop and return false — not a violation.
    "cursor-red-500",
    "animate-blue-300",
    "grid-gray-100",
  ])(
    "%s classifies as null",
    (cls) => {
      expect(classifyViolation(cls, DEFAULT_POLICY)).toBeNull();
    },
  );
});

describe("classifyViolation — returns '4px-grid' for spacing violations", () => {
  it.each(["p-1", "m-3", "gap-1", "scroll-mt-1", "size-1", "-p-1", "hover:p-1"])(
    "%s classifies as '4px-grid'",
    (cls) => {
      expect(classifyViolation(cls, DEFAULT_POLICY)).toBe("4px-grid");
    },
  );
});

describe("classifyViolation — returns 'raw-palette' for raw palette references", () => {
  it.each([
    "bg-red-500", "text-blue-300", "border-gray-100",
    "ring-slate-900", "fill-rose-400", "hover:bg-red-500",
  ])(
    "%s classifies as 'raw-palette'",
    (cls) => {
      expect(classifyViolation(cls, DEFAULT_POLICY)).toBe("raw-palette");
    },
  );
});

describe("classifyViolation — whitelist overrides suppress the 4px-grid kind", () => {
  const policy = GridPolicySchema.parse({ unit: 8, fourPxAllowed: ["p-1"] });

  it("whitelisted p-1 classifies as null", () => {
    expect(classifyViolation("p-1", policy)).toBeNull();
  });

  it("non-whitelisted m-1 still classifies as 4px-grid", () => {
    expect(classifyViolation("m-1", policy)).toBe("4px-grid");
  });
});

describe("classifyViolation — paletteAllowedTokens overrides suppress the raw-palette kind", () => {
  const policy = GridPolicySchema.parse({
    unit: 8,
    paletteAllowedTokens: ["bg-red-500"],
  });

  it("allowed bg-red-500 classifies as null", () => {
    expect(classifyViolation("bg-red-500", policy)).toBeNull();
  });

  it("non-allowed bg-blue-300 still classifies as raw-palette", () => {
    expect(classifyViolation("bg-blue-300", policy)).toBe("raw-palette");
  });
});

describe("violationMessage — produces readable messages for each violation kind", () => {
  it("4px-grid message names the class and references 8px grid", () => {
    const msg = violationMessage("4px-grid", "p-1");
    expect(msg).toContain("p-1");
    expect(msg).toContain("8px");
  });

  it("raw-palette message names the class and references design tokens", () => {
    const msg = violationMessage("raw-palette", "bg-red-500");
    expect(msg).toContain("bg-red-500");
    expect(msg.toLowerCase()).toMatch(/token|palette/);
  });

  it("messages for different classes differ", () => {
    const a = violationMessage("4px-grid", "p-1");
    const b = violationMessage("4px-grid", "m-3");
    expect(a).not.toBe(b);
  });
});
