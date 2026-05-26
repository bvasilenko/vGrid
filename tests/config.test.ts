// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { loadConfig } from "../src/config.js";
import { DEFAULT_POLICY } from "../src/schema.js";

const TMP = join(import.meta.dirname, "__tmp_config__");

beforeEach(() => {
  mkdirSync(TMP, { recursive: true });
});

afterEach(() => {
  rmSync(TMP, { recursive: true, force: true });
});

describe("config loader", () => {
  it("returns DEFAULT_POLICY when no config file exists", () => {
    const policy = loadConfig(TMP);
    expect(policy).toEqual(DEFAULT_POLICY);
  });

  it("parses a valid vgrid.config.json", () => {
    writeFileSync(
      join(TMP, "vgrid.config.json"),
      JSON.stringify({ unit: 8, fourPxAllowed: ["p-1"], repeatThreshold: 3 }),
    );
    const policy = loadConfig(TMP);
    expect(policy.fourPxAllowed).toEqual(["p-1"]);
    expect(policy.repeatThreshold).toBe(3);
  });

  it("throws an actionable error for invalid JSON", () => {
    writeFileSync(join(TMP, "vgrid.config.json"), "{ not valid json }");
    expect(() => loadConfig(TMP)).toThrowError("invalid JSON");
  });

  it("throws an actionable error for config that fails schema validation", () => {
    writeFileSync(
      join(TMP, "vgrid.config.json"),
      JSON.stringify({ unit: 4 }),
    );
    expect(() => loadConfig(TMP)).toThrowError("invalid config");
  });

  it("throws when a required field has a wrong type", () => {
    writeFileSync(
      join(TMP, "vgrid.config.json"),
      JSON.stringify({ unit: 8, repeatThreshold: "five" }),
    );
    expect(() => loadConfig(TMP)).toThrowError("invalid config");
  });

  it("throws when unknown fields are present (strict schema)", () => {
    writeFileSync(
      join(TMP, "vgrid.config.json"),
      JSON.stringify({ unit: 8, unknownField: true }),
    );
    expect(() => loadConfig(TMP)).toThrowError("invalid config");
  });

  it("applies default values for optional fields", () => {
    writeFileSync(
      join(TMP, "vgrid.config.json"),
      JSON.stringify({ unit: 8 }),
    );
    const policy = loadConfig(TMP);
    expect(policy.fourPxAllowed).toEqual([]);
    expect(policy.paletteAllowedTokens).toEqual([]);
    expect(policy.repeatThreshold).toBe(5);
  });
});
