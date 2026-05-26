// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { runPreflight } from "../src/preflight.js";
import { GridPolicySchema } from "../src/schema.js";

const TMP = join(import.meta.dirname, "__tmp_preflight__");

beforeEach(() => {
  mkdirSync(join(TMP, "src"), { recursive: true });
});

afterEach(() => {
  rmSync(TMP, { recursive: true, force: true });
});

describe("preflight strictness", () => {
  it("returns passed=false when violations exist", async () => {
    writeFileSync(join(TMP, "src/bad.html"), `<div class="p-1"></div>`);

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
    });

    const { passed } = await runPreflight(policy);
    expect(passed).toBe(false);
  });

  it("returns passed=false when only repeat candidates exist", async () => {
    const content = Array.from(
      { length: 6 },
      (_, i) => `<div class="flex-row">${i}</div>`,
    ).join("\n");
    writeFileSync(join(TMP, "src/repeat.html"), content);

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
      repeatThreshold: 5,
    });

    const { passed } = await runPreflight(policy);
    expect(passed).toBe(false);
  });

  it("returns passed=true when scan is fully clean", async () => {
    writeFileSync(join(TMP, "src/clean.html"), `<div class="p-2 flex"></div>`);

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
    });

    const { passed } = await runPreflight(policy);
    expect(passed).toBe(true);
  });

  it("returns passed=false when both violations and repeats exist", async () => {
    const content =
      Array.from({ length: 6 }, (_, i) => `<div class="flex-row p-1">${i}</div>`).join("\n");
    writeFileSync(join(TMP, "src/mixed.html"), content);

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
      repeatThreshold: 5,
    });

    const { passed, scanResult } = await runPreflight(policy);
    expect(passed).toBe(false);
    expect(scanResult.violations.length).toBeGreaterThan(0);
    expect(scanResult.repeatCandidates.length).toBeGreaterThan(0);
  });
});
