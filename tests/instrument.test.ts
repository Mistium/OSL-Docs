/* What the copy of a program reports. Only the syntax tree is needed for
   this: nothing here is compiled or run. */

import { expect, test } from "bun:test";
import { instrument } from "../src/lib/trace";
import { loadCompiler } from "../scripts/osl";

const { oslTree } = await loadCompiler();

/* The names reported before each line, with every report of a line in turn. */
function reports(source: string): Map<number, string[]> {
  const { tree } = JSON.parse(oslTree(JSON.stringify({ files: { "main.osl": source }, entry: "main.osl" })));
  const found = new Map<number, string[]>();
  for (const m of instrument(source, tree)!.code.matchAll(/^log "\\u\{1\}(\d+)(.*)$/gm)) {
    found.set(Number(m[1]), [...m[2].matchAll(/\\u\{2\}(\w+)=/g)].map((n) => n[1]));
  }
  return found;
}

test("a lambda shows what it kept, but not a name it declares for itself", () => {
  const seen = reports(`def outer() int (
  int n = 10
  int count = 0
  def inner() int (
    int n = 5
    count ++
    return n + count
  )
  return inner()
)
log outer()`);
  expect(seen.get(5)).toEqual(["count"]);
  expect(seen.get(6)).toEqual(["count", "n"]);
  expect(seen.get(9)).toContain("n");
});

test("a loop over a constant shows each item that can be handed on", () => {
  const seen = reports(`const<string> word = "hi"
const<int[][]> rows = [[1, 2], [3]]
for c in word (
  log c
)
for i, row in rows (
  log i
  for cell in row (
    log cell
  )
)`);
  expect(seen.get(4)).toEqual(["c"]);
  expect(seen.get(7)).toEqual(["i"]);
  expect(seen.get(9)).toEqual(["i", "cell"]);
});

test("a constant in one function hides nothing in another", () => {
  const seen = reports(`def first(const<int[][]> items) (
  for x in items (
    log x.len
  )
)
def second(int[][] items) (
  for x in items (
    log x.len
  )
)
first([[1]])
second([[1]])`);
  expect(seen.get(3)).toEqual([]);
  expect(seen.get(8)).toEqual(["items", "x"]);
});

test("every report puts the depth back to its own function's", () => {
  const source = `def two() iter<int> (
  yield 1
  yield 2
)
for n in two() (
  log n
)`;
  const { tree } = JSON.parse(oslTree(JSON.stringify({ files: { "main.osl": source }, entry: "main.osl" })));
  const { code } = instrument(source, tree)!;
  expect(code).toMatch(/osl_depth = osl_at_\d+\nlog "\\u\{1\}3/);
  expect(code).toMatch(/osl_depth = 0\nlog "\\u\{1\}6/);
});
