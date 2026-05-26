// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import chalk from "chalk";
import { relative } from "node:path";
import type { RepeatCandidate, ScanResult, Violation } from "./types.js";

function formatViolation(v: Violation, cwd: string): string {
  const rel = relative(cwd, v.file);
  const loc = chalk.dim(`${rel}:${v.line}:${v.column}`);
  const kind = v.kind === "4px-grid"
    ? chalk.yellow("4px-grid")
    : chalk.magenta("raw-palette");
  return `  ${loc}  ${kind}  ${v.message}`;
}

function formatRepeatCandidate(r: RepeatCandidate): string {
  return `  ${chalk.cyan(r.classGroup)}  ${chalk.dim(`×${r.count}`)}`;
}

export function renderCheckReport(result: ScanResult, cwd: string): string {
  const lines: string[] = [];

  if (result.violations.length === 0 && result.repeatCandidates.length === 0) {
    lines.push(chalk.green("✓ No violations found"));
    return lines.join("\n");
  }

  if (result.violations.length > 0) {
    lines.push(chalk.red(`✖ ${result.violations.length} violation(s)`));
    for (const v of result.violations) {
      lines.push(formatViolation(v, cwd));
    }
  }

  if (result.repeatCandidates.length > 0) {
    lines.push("");
    lines.push(chalk.blue(`⚠ ${result.repeatCandidates.length} repeat candidate(s)`));
    for (const r of result.repeatCandidates) {
      lines.push(formatRepeatCandidate(r));
    }
  }

  return lines.join("\n");
}

export function renderMapReport(
  policy: import("./schema.js").GridPolicy,
): string {
  const lines: string[] = [
    chalk.bold("Active policy map"),
    "",
    `  unit:                ${chalk.cyan(String(policy.unit))}px`,
    `  fourPxAllowed:       ${policy.fourPxAllowed.length > 0 ? chalk.green(policy.fourPxAllowed.join(", ")) : chalk.dim("(none)")}`,
    `  paletteAllowedTokens:${policy.paletteAllowedTokens.length > 0 ? " " + chalk.green(policy.paletteAllowedTokens.join(", ")) : " " + chalk.dim("(none)")}`,
    `  repeatThreshold:     ${chalk.cyan(String(policy.repeatThreshold))}`,
    `  scan:                ${policy.scan.join(", ")}`,
  ];
  return lines.join("\n");
}
