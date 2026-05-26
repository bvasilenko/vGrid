// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { glob } from "glob";
import type { GridPolicy } from "./schema.js";
import type {
  ClassOccurrence,
  RepeatCandidate,
  ScanResult,
  TelemetryEntry,
  TelemetryRecord,
  Violation,
} from "./types.js";
import { extractClassOccurrences } from "./extractor.js";
import { classifyViolation, violationMessage } from "./policy.js";

function buildTelemetry(
  occurrences: ReadonlyArray<ClassOccurrence>,
  scannedFiles: number,
): TelemetryRecord {
  const counts = new Map<string, number>();

  for (const occ of occurrences) {
    counts.set(occ.className, (counts.get(occ.className) ?? 0) + 1);
  }

  const entries: TelemetryEntry[] = [...counts.entries()]
    .map(([className, count]) => ({ className, count }))
    .sort((a, b) => a.className.localeCompare(b.className));

  return {
    entries,
    scannedFiles,
    totalClasses: occurrences.length,
  };
}

function buildRepeatCandidates(
  occurrences: ReadonlyArray<ClassOccurrence>,
  threshold: number,
): ReadonlyArray<RepeatCandidate> {
  const groupCounts = new Map<string, number>();

  for (const occ of occurrences) {
    groupCounts.set(occ.className, (groupCounts.get(occ.className) ?? 0) + 1);
  }

  return [...groupCounts.entries()]
    .filter(([, count]) => count > threshold)
    .map(([classGroup, count]) => ({ classGroup, count }))
    .sort((a, b) => b.count - a.count || a.classGroup.localeCompare(b.classGroup));
}

export async function resolveFiles(
  globs: ReadonlyArray<string>,
  cwd: string = process.cwd(),
): Promise<ReadonlyArray<string>> {
  const results = await Promise.all(
    globs.map((pattern) =>
      glob(pattern, { cwd, absolute: true, nodir: true }),
    ),
  );

  const unique = [...new Set(results.flat())];
  return unique.sort();
}

export async function scan(
  policy: GridPolicy,
  cwd: string = process.cwd(),
): Promise<ScanResult> {
  const files = await resolveFiles(policy.scan, cwd);

  const allOccurrences: ClassOccurrence[] = [];
  const violations: Violation[] = [];

  for (const file of files) {
    const occurrences = extractClassOccurrences(file);
    allOccurrences.push(...occurrences);

    for (const occ of occurrences) {
      const kind = classifyViolation(occ.className, policy);
      if (kind !== null) {
        violations.push({
          file: occ.file,
          line: occ.line,
          column: occ.column,
          className: occ.className,
          kind,
          message: violationMessage(kind, occ.className),
        });
      }
    }
  }

  const sortedViolations = violations.sort(
    (a, b) =>
      a.file.localeCompare(b.file) ||
      a.line - b.line ||
      a.column - b.column,
  );

  return {
    violations: sortedViolations,
    repeatCandidates: buildRepeatCandidates(
      allOccurrences,
      policy.repeatThreshold,
    ),
    telemetry: buildTelemetry(allOccurrences, files.length),
  };
}
