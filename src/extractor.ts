// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { readFileSync } from "node:fs";
import type { ClassOccurrence } from "./types.js";

// Within a confirmed class-bearing string every whitespace-separated token is
// a class name. Within dynamic expressions (template literals, helper args)
// we filter through TAILWIND_SHAPE_RE so that arbitrary JS identifiers are
// not surfaced as class names.
const TAILWIND_SHAPE_RE =
  /(?:[\w-]+:)*(?:[a-z][a-z0-9]*(?:-[a-z0-9.[\]/]+)*|[a-z][a-z0-9]+)/g;

interface PatternSpec {
  readonly re: RegExp;
  readonly whitespaceSegment: boolean;
}

const EXTRACTION_PATTERNS: ReadonlyArray<PatternSpec> = [
  { re: /\bclass\s*=\s*(?:"([^"]*?)"|'([^']*?)')/g, whitespaceSegment: true },
  { re: /\bclassName\s*=\s*(?:"([^"]*?)"|'([^']*?)')/g, whitespaceSegment: true },
  { re: /\bclassName\s*=\s*\{\s*(?:'([^']*?)'|"([^"]*?)")\s*\}/g, whitespaceSegment: true },
  { re: /\bclassName\s*=\s*\{`([^`]*?)`\}/g, whitespaceSegment: false },
  { re: /\b(?:clsx|cn|twMerge|cva)\s*\(([^)]*?)\)/gs, whitespaceSegment: false },
  { re: /\?\s*['"`]([^'"`\n]*?)['"`]\s*:/g, whitespaceSegment: false },
  { re: /:\s*['"`]([^'"`\n]*?)['"`]/g, whitespaceSegment: false },
];

function lineColumnAt(
  source: string,
  index: number,
): { line: number; column: number } {
  const before = source.slice(0, index);
  const lines = before.split("\n");
  const line = lines.length;
  const column = (lines[lines.length - 1]?.length ?? 0) + 1;
  return { line, column };
}

function tokensFromWhitespaceSegment(segment: string): ReadonlyArray<string> {
  return segment.split(/\s+/).filter((t) => t.length > 0);
}

function tokensFromDynamicSegment(segment: string): ReadonlyArray<string> {
  const tokens: string[] = [];
  let m: RegExpExecArray | null;
  const re = new RegExp(TAILWIND_SHAPE_RE.source, "g");
  while ((m = re.exec(segment)) !== null) {
    tokens.push(m[0]);
  }
  return tokens;
}

function locateTokenInSource(
  source: string,
  token: string,
  searchFrom: number,
): number {
  const idx = source.indexOf(token, searchFrom);
  return idx === -1 ? searchFrom : idx;
}

export function extractClassOccurrences(
  file: string,
): ReadonlyArray<ClassOccurrence> {
  const source = readFileSync(file, "utf-8");
  const occurrences: ClassOccurrence[] = [];
  const seenKeys = new Set<string>();

  for (const spec of EXTRACTION_PATTERNS) {
    const re = new RegExp(spec.re.source, spec.re.flags);
    let match: RegExpExecArray | null;

    while ((match = re.exec(source)) !== null) {
      const matchStart = match.index;

      for (let g = 1; g < match.length; g++) {
        const segment = match[g];
        if (!segment) continue;

        const segmentStart = source.indexOf(segment, matchStart);
        const tokens = spec.whitespaceSegment
          ? tokensFromWhitespaceSegment(segment)
          : tokensFromDynamicSegment(segment);

        let cursor = segmentStart;
        for (const token of tokens) {
          const tokenPos = locateTokenInSource(source, token, cursor);
          cursor = tokenPos + token.length;
          const { line, column } = lineColumnAt(source, tokenPos);
          const key = `${line}:${column}:${token}`;
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            occurrences.push({ file, line, column, className: token });
          }
        }
      }
    }
  }

  return occurrences.sort(
    (a, b) => a.line - b.line || a.column - b.column,
  );
}
