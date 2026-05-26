// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { describe, it, expect } from "vitest";
import { isSpacingViolation } from "../src/policy.js";
import { GridPolicySchema } from "../src/schema.js";

describe("fourPxAllowed whitelist — exempts listed classes", () => {
  const policy = GridPolicySchema.parse({
    unit: 8,
    fourPxAllowed: ["p-1", "m-1"],
  });

  it("p-1 is clean when whitelisted", () => {
    expect(isSpacingViolation("p-1", policy)).toBe(false);
  });

  it("m-1 is clean when whitelisted", () => {
    expect(isSpacingViolation("m-1", policy)).toBe(false);
  });
});

describe("fourPxAllowed whitelist — does not exempt unlisted classes", () => {
  const policy = GridPolicySchema.parse({
    unit: 8,
    fourPxAllowed: ["p-1"],
  });

  it("p-3 (different value) is still flagged", () => {
    expect(isSpacingViolation("p-3", policy)).toBe(true);
  });

  it("gap-1 (different family) is still flagged when not whitelisted", () => {
    expect(isSpacingViolation("gap-1", policy)).toBe(true);
  });

  it("m-1 (different family) is still flagged when not whitelisted", () => {
    expect(isSpacingViolation("m-1", policy)).toBe(true);
  });
});

describe("fourPxAllowed whitelist — exemption covers responsive and state variants", () => {
  const policy = GridPolicySchema.parse({
    unit: 8,
    fourPxAllowed: ["p-1"],
  });

  it.each(["hover:p-1", "md:p-1", "dark:p-1", "focus:p-1", "lg:hover:p-1"])(
    "%s is clean because base p-1 is whitelisted",
    (cls) => {
      expect(isSpacingViolation(cls, policy)).toBe(false);
    },
  );
});

describe("fourPxAllowed whitelist — empty list flags all 4px violations", () => {
  const policy = GridPolicySchema.parse({ unit: 8 });

  it.each(["p-1", "m-1", "gap-1", "pt-3", "hover:m-1"])(
    "%s is flagged with empty whitelist",
    (cls) => {
      expect(isSpacingViolation(cls, policy)).toBe(true);
    },
  );
});
