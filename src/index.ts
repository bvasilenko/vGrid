// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
export { GridPolicySchema, DEFAULT_POLICY } from "./schema.js";
export type { GridPolicy } from "./schema.js";
export type {
  ClassOccurrence,
  RepeatCandidate,
  ScanResult,
  TelemetryEntry,
  TelemetryRecord,
  Violation,
  ViolationKind,
} from "./types.js";
export { loadConfig } from "./config.js";
export { runCheck } from "./check.js";
export { runPreflight } from "./preflight.js";
export { collectTelemetry, serializeTelemetry } from "./telemetry.js";
export { scan, resolveFiles } from "./scanner.js";
export { isSpacingViolation, isPaletteViolation, classifyViolation } from "./policy.js";
export { extractClassOccurrences } from "./extractor.js";
