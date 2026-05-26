// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { extractClassOccurrences } from "../src/extractor.js";

const TMP = join(import.meta.dirname, "__tmp_extractor__");

function write(name: string, content: string): string {
  const path = join(TMP, name);
  writeFileSync(path, content, "utf-8");
  return path;
}

function classNames(file: string): ReadonlyArray<string> {
  return extractClassOccurrences(file).map((o) => o.className);
}

beforeEach(() => mkdirSync(TMP, { recursive: true }));
afterEach(() => rmSync(TMP, { recursive: true, force: true }));

describe("extractor — HTML class attribute", () => {
  it("extracts single class from class=\"...\"", () => {
    const f = write("a.html", `<div class="flex"></div>`);
    expect(classNames(f)).toContain("flex");
  });

  it("extracts all classes from a multi-class attribute", () => {
    const f = write("b.html", `<div class="p-2 flex items-center gap-4"></div>`);
    const names = classNames(f);
    expect(names).toContain("p-2");
    expect(names).toContain("flex");
    expect(names).toContain("items-center");
    expect(names).toContain("gap-4");
  });

  it("extracts classes from single-quote class attributes", () => {
    const f = write("c.html", `<div class='p-2 flex'></div>`);
    expect(classNames(f)).toContain("p-2");
    expect(classNames(f)).toContain("flex");
  });
});

describe("extractor — JSX className attribute", () => {
  it("extracts from className=\"...\"", () => {
    const f = write("a.tsx", `<div className="p-2 flex"></div>`);
    expect(classNames(f)).toContain("p-2");
    expect(classNames(f)).toContain("flex");
  });

  it("extracts from className={'...'}", () => {
    const f = write("b.tsx", `<div className={'p-2 flex'}></div>`);
    expect(classNames(f)).toContain("p-2");
    expect(classNames(f)).toContain("flex");
  });

  it("extracts from className={\"...\"}", () => {
    const f = write("c.tsx", `<div className={"p-2 flex"}></div>`);
    expect(classNames(f)).toContain("p-2");
    expect(classNames(f)).toContain("flex");
  });
});

describe("extractor — JSX template literal body", () => {
  it("extracts utility tokens from className={`...`}", () => {
    const f = write("d.tsx", "const el = <div className={`p-2 flex`}></div>;");
    expect(classNames(f)).toContain("p-2");
    expect(classNames(f)).toContain("flex");
  });

  it("extracts static segments from a template literal with expression", () => {
    const f = write("e.tsx", "const el = <div className={`p-2 ${extra} gap-4`}></div>;");
    expect(classNames(f)).toContain("p-2");
    expect(classNames(f)).toContain("gap-4");
  });
});

describe("extractor — clsx / cn / twMerge helper arguments", () => {
  it("extracts classes from clsx('...')", () => {
    const f = write("f.ts", `const c = clsx('p-2 flex');`);
    expect(classNames(f)).toContain("p-2");
    expect(classNames(f)).toContain("flex");
  });

  it("extracts classes from cn('...')", () => {
    const f = write("g.ts", `const c = cn('p-2', 'gap-4');`);
    expect(classNames(f)).toContain("p-2");
    expect(classNames(f)).toContain("gap-4");
  });

  it("extracts classes from twMerge('...')", () => {
    const f = write("h.ts", `const c = twMerge('p-1 bg-red-500');`);
    expect(classNames(f)).toContain("p-1");
    expect(classNames(f)).toContain("bg-red-500");
  });

  it("extracts classes from cva('...')", () => {
    const f = write("i.ts", `const c = cva('flex items-center');`);
    expect(classNames(f)).toContain("flex");
    expect(classNames(f)).toContain("items-center");
  });
});

describe("extractor — ternary expression arms", () => {
  it("extracts classes from the true arm of a ternary", () => {
    const f = write("j.ts", `const c = isActive ? 'bg-red-500' : 'bg-primary';`);
    expect(classNames(f)).toContain("bg-red-500");
  });

  it("extracts classes from the false arm of a ternary", () => {
    const f = write("k.ts", `const c = isActive ? 'bg-red-500' : 'bg-primary';`);
    expect(classNames(f)).toContain("bg-primary");
  });
});

describe("extractor — position tracking", () => {
  it("reports line=1 for a class on the first line", () => {
    const f = write("l.html", `<div class="p-2"></div>`);
    const occ = extractClassOccurrences(f).find((o) => o.className === "p-2");
    expect(occ?.line).toBe(1);
  });

  it("reports line=2 for a class on the second line", () => {
    const f = write("m.html", `<div>\n<span class="p-2"></span></div>`);
    const occ = extractClassOccurrences(f).find((o) => o.className === "p-2");
    expect(occ?.line).toBe(2);
  });

  it("reports column > 1 for a class that is not at start of line", () => {
    const f = write("n.html", `<div class="flex p-2"></div>`);
    const p2 = extractClassOccurrences(f).find((o) => o.className === "p-2");
    expect((p2?.column ?? 0)).toBeGreaterThan(1);
  });
});

describe("extractor — deduplication", () => {
  it("does not produce duplicate entries for the same position", () => {
    const f = write("o.tsx", `<div className="p-2 flex"></div>`);
    const names = classNames(f);
    const p2Count = names.filter((n) => n === "p-2").length;
    expect(p2Count).toBe(1);
  });

  it("produces separate entries for the same class at different positions", () => {
    const f = write("p.html", [
      `<div class="flex"></div>`,
      `<div class="flex"></div>`,
    ].join("\n"));
    const flexOccs = extractClassOccurrences(f).filter((o) => o.className === "flex");
    expect(flexOccs.length).toBe(2);
    expect(flexOccs[0]?.line).not.toBe(flexOccs[1]?.line);
  });
});

describe("extractor — output ordering", () => {
  it("returns occurrences sorted by line ascending", () => {
    const f = write("q.html", [
      `<div class="flex"></div>`,
      `<div class="p-2"></div>`,
    ].join("\n"));
    const lines = extractClassOccurrences(f).map((o) => o.line);
    expect(lines).toEqual([...lines].sort((a, b) => a - b));
  });
});
