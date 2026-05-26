// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { runCheck } from "../src/check.js";
import { GridPolicySchema } from "../src/schema.js";

const TMP = join(import.meta.dirname, "__tmp_check__");

beforeEach(() => {
  mkdirSync(join(TMP, "src"), { recursive: true });
});

afterEach(() => {
  rmSync(TMP, { recursive: true, force: true });
});

describe("runCheck", () => {
  it("returns violations for a file with 4px classes", async () => {
    writeFileSync(join(TMP, "src/a.html"), `<div class="p-1"></div>`);

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
    });

    const result = await runCheck({ policy });
    expect(result.violations.length).toBeGreaterThan(0);
    expect(result.violations[0]?.kind).toBe("4px-grid");
  });

  it("returns zero violations for a clean file", async () => {
    writeFileSync(join(TMP, "src/b.html"), `<div class="p-2 flex"></div>`);

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
    });

    const result = await runCheck({ policy });
    expect(result.violations).toHaveLength(0);
  });

  it("respects globOverride over policy.scan", async () => {
    writeFileSync(join(TMP, "src/dirty.html"), `<div class="p-1"></div>`);
    writeFileSync(join(TMP, "src/other.html"), `<div class="p-2"></div>`);

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
    });

    const result = await runCheck({
      policy,
      globOverride: [`${TMP}/src/other.html`],
    });

    expect(result.violations).toHaveLength(0);
  });
});
