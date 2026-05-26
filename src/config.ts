// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { ZodError } from "zod";
import { GridPolicySchema, DEFAULT_POLICY, type GridPolicy } from "./schema.js";

const CONFIG_FILENAME = "vgrid.config.json";

function formatZodError(error: ZodError): string {
  return error.issues
    .map((issue) => `  ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
}

export function loadConfig(cwd: string = process.cwd()): GridPolicy {
  const configPath = resolve(cwd, CONFIG_FILENAME);

  if (!existsSync(configPath)) {
    return DEFAULT_POLICY;
  }

  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(configPath, "utf-8"));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`${CONFIG_FILENAME}: invalid JSON — ${message}`);
  }

  const result = GridPolicySchema.safeParse(raw);
  if (!result.success) {
    throw new Error(
      `${CONFIG_FILENAME}: invalid config\n${formatZodError(result.error)}`,
    );
  }

  return result.data;
}
