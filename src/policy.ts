// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import type { GridPolicy } from "./schema.js";
import type { ViolationKind } from "./types.js";

// Sorted longest-first: prefix stripping is greedy, so longer prefixes must
// be tested before shorter ones that are a prefix of them (e.g. "scroll-mx"
// before "scroll-m", "gap-x" before "gap").
const SPACING_PREFIXES = [
  "scroll-mx",
  "scroll-my",
  "scroll-mt",
  "scroll-mr",
  "scroll-mb",
  "scroll-ml",
  "scroll-px",
  "scroll-py",
  "scroll-pt",
  "scroll-pr",
  "scroll-pb",
  "scroll-pl",
  "scroll-m",
  "scroll-p",
  "space-x",
  "space-y",
  "inset-x",
  "inset-y",
  "gap-x",
  "gap-y",
  "min-w",
  "min-h",
  "max-w",
  "max-h",
  "size",
  "basis",
  "inset",
  "gap",
  "mx",
  "my",
  "mt",
  "mr",
  "mb",
  "ml",
  "ms",
  "me",
  "px",
  "py",
  "pt",
  "pr",
  "pb",
  "pl",
  "ps",
  "pe",
  "top",
  "right",
  "bottom",
  "left",
  "m",
  "p",
  "w",
  "h",
] as const;

const PALETTE_PREFIXES = [
  "bg",
  "text",
  "border",
  "ring",
  "outline",
  "divide",
  "from",
  "via",
  "to",
  "accent",
  "caret",
  "fill",
  "stroke",
  "shadow",
  "decoration",
  "placeholder",
] as const;

// n × 0.25rem = n × 4px. On the 8px grid iff n is an even integer.
const FRACTIONAL_VALUES = new Set(["0.5", "1.5", "2.5", "3.5"]);

function isNonEightPxValue(value: string): boolean {
  if (FRACTIONAL_VALUES.has(value)) return true;

  const num = Number(value);
  if (!Number.isFinite(num)) return false;
  if (num === 0) return false;

  return num % 2 !== 0;
}

function stripResponsiveAndStateVariants(token: string): string {
  const parts = token.split(":");
  return parts[parts.length - 1] ?? token;
}

function stripNegativePrefix(base: string): { negative: boolean; rest: string } {
  if (base.startsWith("-")) {
    return { negative: true, rest: base.slice(1) };
  }
  return { negative: false, rest: base };
}

export function isSpacingViolation(
  token: string,
  policy: GridPolicy,
): boolean {
  const base = stripResponsiveAndStateVariants(token);
  const { rest } = stripNegativePrefix(base);

  for (const prefix of SPACING_PREFIXES) {
    if (!rest.startsWith(prefix + "-")) continue;

    const value = rest.slice(prefix.length + 1);

    if (!isNonEightPxValue(value)) return false;

    return !policy.fourPxAllowed.includes(token) &&
      !policy.fourPxAllowed.includes(base);
  }

  return false;
}

const NUMERIC_SHADE_RE = /^[a-z]+-[a-z]+-\d+$/;

export function isPaletteViolation(
  token: string,
  policy: GridPolicy,
): boolean {
  const base = stripResponsiveAndStateVariants(token);

  if (!NUMERIC_SHADE_RE.test(base)) return false;

  for (const prefix of PALETTE_PREFIXES) {
    if (!base.startsWith(prefix + "-")) continue;

    const colorPart = base.slice(prefix.length + 1);
    const shadeIndex = colorPart.lastIndexOf("-");
    if (shadeIndex === -1) return false;

    const shade = colorPart.slice(shadeIndex + 1);
    if (!/^\d+$/.test(shade)) return false;

    return (
      !policy.paletteAllowedTokens.includes(token) &&
      !policy.paletteAllowedTokens.includes(base)
    );
  }

  return false;
}

export function classifyViolation(
  token: string,
  policy: GridPolicy,
): ViolationKind | null {
  if (isSpacingViolation(token, policy)) return "4px-grid";
  if (isPaletteViolation(token, policy)) return "raw-palette";
  return null;
}

export function violationMessage(kind: ViolationKind, className: string): string {
  if (kind === "4px-grid") {
    return `"${className}" is not on the 8px grid (use even spacing units like p-2, p-4)`;
  }
  return `"${className}" is a raw palette reference (use a design token instead)`;
}
