// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

export type ViolationKind = "4px-grid" | "raw-palette";

export interface Violation {
  readonly file: string;
  readonly line: number;
  readonly column: number;
  readonly className: string;
  readonly kind: ViolationKind;
  readonly message: string;
}

export interface RepeatCandidate {
  readonly classGroup: string;
  readonly count: number;
}

export interface ScanResult {
  readonly violations: ReadonlyArray<Violation>;
  readonly repeatCandidates: ReadonlyArray<RepeatCandidate>;
  readonly telemetry: TelemetryRecord;
}

export interface TelemetryEntry {
  readonly className: string;
  readonly count: number;
}

export interface TelemetryRecord {
  readonly entries: ReadonlyArray<TelemetryEntry>;
  readonly scannedFiles: number;
  readonly totalClasses: number;
}

export interface ClassOccurrence {
  readonly file: string;
  readonly line: number;
  readonly column: number;
  readonly className: string;
}
