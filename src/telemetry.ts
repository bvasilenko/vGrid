// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import type { GridPolicy } from "./schema.js";
import type { TelemetryRecord } from "./types.js";
import { scan } from "./scanner.js";

export async function collectTelemetry(
  policy: GridPolicy,
  cwd: string = process.cwd(),
): Promise<TelemetryRecord> {
  const result = await scan(policy, cwd);
  return result.telemetry;
}

export function serializeTelemetry(record: TelemetryRecord): string {
  return JSON.stringify(record, null, 2);
}
