// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import type { GridPolicy } from "./schema.js";
import type { ScanResult } from "./types.js";
import { scan } from "./scanner.js";

export interface PreflightResult {
  readonly scanResult: ScanResult;
  readonly passed: boolean;
}

export async function runPreflight(
  policy: GridPolicy,
  cwd: string = process.cwd(),
): Promise<PreflightResult> {
  const scanResult = await scan(policy, cwd);

  const passed =
    scanResult.violations.length === 0 &&
    scanResult.repeatCandidates.length === 0;

  return { scanResult, passed };
}
