// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { scan } from "../src/scanner.js";
import { GridPolicySchema } from "../src/schema.js";

const TMP = join(import.meta.dirname, "__tmp_scope__");

function writeFile(rel: string, content: string): void {
  const full = join(TMP, rel);
  mkdirSync(full.slice(0, full.lastIndexOf("/")), { recursive: true });
  writeFileSync(full, content, "utf-8");
}

beforeEach(() => {
  mkdirSync(TMP, { recursive: true });
});

afterEach(() => {
  rmSync(TMP, { recursive: true, force: true });
});

describe("glob scope enforcement", () => {
  it("does not scan files outside the configured globs", async () => {
    writeFile("src/index.html", `<div class="p-1 bg-red-500"></div>`);
    writeFile("other/index.html", `<div class="p-1 bg-red-500"></div>`);

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
    });

    const result = await scan(policy);

    for (const v of result.violations) {
      expect(v.file).toContain(`${TMP}/src`);
    }
    expect(result.violations.length).toBeGreaterThan(0);
  });

  it("does not inspect files whose extension is excluded from the glob", async () => {
    writeFile("src/clean.html", `<div class="p-2"></div>`);
    writeFile("src/dirty.txt", `<div class="p-1"></div>`);

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
    });

    const result = await scan(policy);
    expect(result.violations).toHaveLength(0);
  });

  it("includes violations from files matched by multiple globs", async () => {
    writeFile("a/index.html", `<div class="p-1"></div>`);
    writeFile("b/index.html", `<div class="p-1"></div>`);

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/a/**/*.html`, `${TMP}/b/**/*.html`],
    });

    const result = await scan(policy);
    const files = [...new Set(result.violations.map((v) => v.file))];
    expect(files.length).toBe(2);
  });
});
