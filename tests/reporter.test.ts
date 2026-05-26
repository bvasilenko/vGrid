// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { describe, it, expect } from "vitest";
import { renderCheckReport, renderMapReport } from "../src/reporter.js";
import { DEFAULT_POLICY, GridPolicySchema } from "../src/schema.js";
import type { ScanResult } from "../src/types.js";

const CLEAN_RESULT: ScanResult = {
  violations: [],
  repeatCandidates: [],
  telemetry: { entries: [], scannedFiles: 0, totalClasses: 0 },
};

const SPACING_VIOLATION_RESULT: ScanResult = {
  violations: [
    {
      file: "/project/src/comp.tsx",
      line: 3,
      column: 14,
      className: "p-1",
      kind: "4px-grid",
      message: '"p-1" is not on the 8px grid',
    },
  ],
  repeatCandidates: [],
  telemetry: { entries: [], scannedFiles: 1, totalClasses: 1 },
};

const PALETTE_VIOLATION_RESULT: ScanResult = {
  violations: [
    {
      file: "/project/src/comp.tsx",
      line: 5,
      column: 20,
      className: "bg-red-500",
      kind: "raw-palette",
      message: '"bg-red-500" is a raw palette reference',
    },
  ],
  repeatCandidates: [],
  telemetry: { entries: [], scannedFiles: 1, totalClasses: 1 },
};

const MIXED_VIOLATION_RESULT: ScanResult = {
  violations: [
    {
      file: "/project/src/a.tsx",
      line: 1,
      column: 1,
      className: "p-1",
      kind: "4px-grid",
      message: '"p-1" is not on the 8px grid',
    },
    {
      file: "/project/src/a.tsx",
      line: 2,
      column: 1,
      className: "bg-red-500",
      kind: "raw-palette",
      message: '"bg-red-500" is a raw palette reference',
    },
  ],
  repeatCandidates: [],
  telemetry: { entries: [], scannedFiles: 1, totalClasses: 2 },
};

const REPEAT_ONLY_RESULT: ScanResult = {
  violations: [],
  repeatCandidates: [{ classGroup: "flex-row", count: 7 }],
  telemetry: { entries: [], scannedFiles: 1, totalClasses: 7 },
};

describe("renderCheckReport — clean result", () => {
  it("signals no violations", () => {
    expect(renderCheckReport(CLEAN_RESULT, "/project")).toContain("No violations");
  });

  it("does not include violation count text", () => {
    const output = renderCheckReport(CLEAN_RESULT, "/project");
    expect(output).not.toMatch(/\d+ violation/);
  });
});

describe("renderCheckReport — 4px-grid violations", () => {
  it("includes violation count", () => {
    expect(renderCheckReport(SPACING_VIOLATION_RESULT, "/project")).toContain("1 violation");
  });

  it("includes relative file path", () => {
    const output = renderCheckReport(SPACING_VIOLATION_RESULT, "/project");
    expect(output).toContain("src/comp.tsx");
  });

  it("does not include absolute path prefix", () => {
    const output = renderCheckReport(SPACING_VIOLATION_RESULT, "/project");
    expect(output).not.toContain("/project/src");
  });
});

describe("renderCheckReport — raw-palette violations", () => {
  it("includes the violation class name in output", () => {
    const output = renderCheckReport(PALETTE_VIOLATION_RESULT, "/project");
    expect(output).toContain("bg-red-500");
  });

  it("includes violation count", () => {
    const output = renderCheckReport(PALETTE_VIOLATION_RESULT, "/project");
    expect(output).toContain("1 violation");
  });
});

describe("renderCheckReport — mixed violations", () => {
  it("reports total count of all violation kinds", () => {
    const output = renderCheckReport(MIXED_VIOLATION_RESULT, "/project");
    expect(output).toContain("2 violation");
  });

  it("includes both class names in output", () => {
    const output = renderCheckReport(MIXED_VIOLATION_RESULT, "/project");
    expect(output).toContain("p-1");
    expect(output).toContain("bg-red-500");
  });
});

describe("renderCheckReport — repeat candidates", () => {
  it("includes candidate class group name", () => {
    const output = renderCheckReport(REPEAT_ONLY_RESULT, "/project");
    expect(output).toContain("flex-row");
  });

  it("includes repeat candidate count label", () => {
    const output = renderCheckReport(REPEAT_ONLY_RESULT, "/project");
    expect(output).toContain("1 repeat candidate");
  });
});

describe("renderMapReport — policy field display", () => {
  it("shows the unit value", () => {
    expect(renderMapReport(DEFAULT_POLICY)).toContain("8");
  });

  it("lists fourPxAllowed entries when set", () => {
    const policy = GridPolicySchema.parse({ unit: 8, fourPxAllowed: ["p-1", "m-1"] });
    const output = renderMapReport(policy);
    expect(output).toContain("p-1");
    expect(output).toContain("m-1");
  });

  it("shows (none) for empty fourPxAllowed", () => {
    expect(renderMapReport(DEFAULT_POLICY)).toContain("(none)");
  });

  it("lists paletteAllowedTokens entries when set", () => {
    const policy = GridPolicySchema.parse({ unit: 8, paletteAllowedTokens: ["bg-primary"] });
    expect(renderMapReport(policy)).toContain("bg-primary");
  });

  it("shows the repeatThreshold value", () => {
    expect(renderMapReport(DEFAULT_POLICY)).toContain("5");
  });
});
