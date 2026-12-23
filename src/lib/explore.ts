/* What the explorers in lessons show, worked out here rather than by running
   OSL so it keeps up with a drag. tests/explore.test.ts holds each of these
   to what a real program printed. */

/* The items from one position to another, both included, counting from 1. */
export const between = <T>(items: T[], from: number, to: number): T[] =>
  items.slice(Math.min(from, to) - 1, Math.max(from, to));

/* What a[from:to] or a[at] is written as, and the same place from the end. */
export function indexCode(name: string, count: number, from: number, to: number): [string, string] {
  const [a, b] = [Math.min(from, to), Math.max(from, to)];
  const back = (n: number) => n - count - 1;
  if (a === b) return [`${name}[${a}]`, `${name}[${back(a)}]`];
  return [`${name}[${a}:${b}]`, `${name}[${back(a)}:${back(b)}]`];
}

/* A number, and which one of the starting numbers it came from. */
export type Item = { value: number; from: number };

export type ChainStep = { code: string; run: (items: Item[]) => Item[] };

export const CHAIN: ChainStep[] = [
  { code: ".filter(n -> n > 3)", run: (items) => items.filter((i) => i.value > 3) },
  { code: ".map(n -> n * 2)", run: (items) => items.map((i) => ({ ...i, value: i.value * 2 })) },
  { code: ".toSorted()", run: (items) => [...items].sort((a, b) => a.value - b.value) },
  { code: ".toReversed()", run: (items) => [...items].reverse() },
  { code: "[1:3]", run: (items) => items.slice(0, 3) },
];

/* When each job starts and ends, one after another or all at once. */
export function schedule(lengths: number[], together: boolean): { start: number; end: number }[] {
  let at = 0;
  return lengths.map((length) => {
    const start = together ? 0 : at;
    at = start + length;
    return { start, end: at };
  });
}
