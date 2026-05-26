// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { scan } from "../src/scanner.js";
import { GridPolicySchema } from "../src/schema.js";

const TMP = join(import.meta.dirname, "__tmp_repeat__");

function writeFile(name: string, content: string): void {
  writeFileSync(join(TMP, name), content, "utf-8");
}

beforeEach(() => {
  mkdirSync(join(TMP, "src"), { recursive: true });
});

afterEach(() => {
  rmSync(TMP, { recursive: true, force: true });
});

describe("repeat candidate detection", () => {
  it("surfaces a class used more than repeatThreshold times", async () => {
    const repeated = Array.from(
      { length: 6 },
      (_, i) => `<div class="flex-row">${i}</div>`,
    ).join("\n");

    writeFile("src/a.html", repeated);

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
      repeatThreshold: 5,
    });

    const result = await scan(policy);

    expect(result.repeatCandidates.some((c) => c.classGroup === "flex-row")).toBe(true);
    expect(
      result.repeatCandidates.find((c) => c.classGroup === "flex-row")?.count,
    ).toBeGreaterThanOrEqual(6);
  });

  it("does not surface a class used exactly at the threshold", async () => {
    const atThreshold = Array.from(
      { length: 5 },
      (_, i) => `<div class="flex-col">${i}</div>`,
    ).join("\n");

    writeFile("src/b.html", atThreshold);

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
      repeatThreshold: 5,
    });

    const result = await scan(policy);

    expect(result.repeatCandidates.some((c) => c.classGroup === "flex-col")).toBe(false);
  });

  it("does not surface a class used fewer than repeatThreshold times", async () => {
    writeFile(
      "src/c.html",
      Array.from({ length: 3 }, (_, i) => `<div class="items-center">${i}</div>`).join("\n"),
    );

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
      repeatThreshold: 5,
    });

    const result = await scan(policy);

    expect(result.repeatCandidates.some((c) => c.classGroup === "items-center")).toBe(false);
  });
});
