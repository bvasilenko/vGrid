// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { collectTelemetry, serializeTelemetry } from "../src/telemetry.js";
import { GridPolicySchema } from "../src/schema.js";
import type { TelemetryRecord } from "../src/types.js";

const TMP = join(import.meta.dirname, "__tmp_telemetry__");

beforeEach(() => {
  mkdirSync(join(TMP, "src"), { recursive: true });
});

afterEach(() => {
  rmSync(TMP, { recursive: true, force: true });
});

describe("telemetry output", () => {
  it("produces entries sorted alphabetically by class name (deterministic)", async () => {
    writeFileSync(
      join(TMP, "src/a.html"),
      `<div class="p-2 flex bg-primary"></div>`,
    );

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
    });

    const record = await collectTelemetry(policy);
    const names = record.entries.map((e) => e.className);
    expect(names).toEqual([...names].sort());
  });

  it("counts classes correctly", async () => {
    writeFileSync(
      join(TMP, "src/b.html"),
      `<div class="flex flex-col"></div><div class="flex"></div>`,
    );

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
    });

    const record = await collectTelemetry(policy);
    const flexEntry = record.entries.find((e) => e.className === "flex");

    expect(flexEntry?.count).toBe(2);
  });

  it("serializes to valid JSON with expected shape", async () => {
    writeFileSync(
      join(TMP, "src/c.html"),
      `<div class="p-2"></div>`,
    );

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
    });

    const record = await collectTelemetry(policy);
    const json = serializeTelemetry(record);
    const parsed = JSON.parse(json) as TelemetryRecord;

    expect(parsed).toHaveProperty("entries");
    expect(parsed).toHaveProperty("scannedFiles");
    expect(parsed).toHaveProperty("totalClasses");
    expect(Array.isArray(parsed.entries)).toBe(true);
    expect(typeof parsed.scannedFiles).toBe("number");
    expect(typeof parsed.totalClasses).toBe("number");
  });

  it("running twice on identical input produces identical output (determinism)", async () => {
    writeFileSync(
      join(TMP, "src/d.html"),
      `<div class="p-2 flex gap-4"></div>`,
    );

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
    });

    const r1 = serializeTelemetry(await collectTelemetry(policy));
    const r2 = serializeTelemetry(await collectTelemetry(policy));

    expect(r1).toBe(r2);
  });

  it("scannedFiles reflects the number of matched files", async () => {
    writeFileSync(join(TMP, "src/e1.html"), `<div class="p-2"></div>`);
    writeFileSync(join(TMP, "src/e2.html"), `<div class="flex"></div>`);

    const policy = GridPolicySchema.parse({
      unit: 8,
      scan: [`${TMP}/src/**/*.html`],
    });

    const record = await collectTelemetry(policy);
    expect(record.scannedFiles).toBe(2);
  });
});
