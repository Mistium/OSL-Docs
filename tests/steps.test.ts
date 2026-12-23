/* The recorded steps (`bun steps`) show what a lesson is about. Recording has
   already checked that each copy prints what its program prints. */

import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { examplesOf, parsePage, type Example } from "../src/lib/markdown";
import { readSteps, restoreLines, type Steps } from "../src/lib/trace";
import { CONTENT, loadSteps } from "../vite/content";

function steps(page: string, which: (e: Example) => boolean | undefined): Steps {
  const { blocks } = parsePage(readFileSync(join(CONTENT, `${page}.md`), "utf8"));
  const example = examplesOf(blocks).find(which)!;
  return readSteps(loadSteps()[example.id] ?? "");
}

const inner = ({ steps }: Steps) => steps.map((s) => Object.fromEntries(s.frames.at(-1)?.values ?? []));

test("variables set from a call or a constructor are shown", () => {
  const shared = inner(steps("learn/classes", (e) => e.step)).at(-1)!;
  expect(shared.a).toBe('{"count":3}');
  expect(shared.b).toBe(shared.a);
  const copies = inner(steps("learn/structs", (e) => e.step)).at(-1)!;
  expect(Object.keys(copies)).toEqual(["a", "b", "c"]);
  expect(copies.a).not.toBe(copies.b);
});

test("the program stays outermost beside a generator that's part way through", () => {
  const run = steps("learn/iterators", (e) => e.step);
  const depths = new Map(run.steps.map((s) => [s.line, s.frames.length]));
  expect(depths.get(9)).toBe(1);
  expect(depths.get(10)).toBe(1);
  expect(depths.get(4)).toBe(2);
});

test("a closure shows the variables it kept", () => {
  const counts = inner(steps("learn/lambdas", (e) => e.step)).map((v) => v.count);
  expect(counts).toContain("3");
});

test("an error that stops a program names the program's own lines", () => {
  const run = steps("learn/errors", (e) => e.fails);
  expect(run.end).toBe("stopped");
  expect(run.output).toContain("in: main.osl:2");
  expect(run.output).toContain("at: main.osl:7");
  const lines = [0, 0, 0, 0, 1, 1, 1, 2, 3, 7];
  expect(restoreLines("\u0001x\n   |\n 9 | go()\n   | ^\n in: main.osl:9\n at: main.osl:10\n", lines)).toBe(
    "\u0001x\n   |\n 3 | go()\n   | ^\n in: main.osl:3\n at: main.osl:7\n",
  );
});
