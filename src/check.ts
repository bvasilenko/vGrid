// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import type { GridPolicy } from "./schema.js";
import type { ScanResult } from "./types.js";
import { scan, resolveFiles } from "./scanner.js";

export interface CheckOptions {
  readonly policy: GridPolicy;
  readonly cwd?: string;
  readonly globOverride?: ReadonlyArray<string>;
}

export async function runCheck(options: CheckOptions): Promise<ScanResult> {
  const cwd = options.cwd ?? process.cwd();
  const policy: GridPolicy = options.globOverride
    ? { ...options.policy, scan: [...options.globOverride] }
    : options.policy;

  return scan(policy, cwd);
}

export { resolveFiles };
