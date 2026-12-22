/* The explorers' answers against what OSL 30.0.13 printed for the same code. */

import { expect, test } from "bun:test";
import { CHAIN, between, indexCode, schedule } from "../src/lib/explore";

const planets = ["Mercury", "Venus", "Earth", "Mars", "Jupiter"];

test("positions count from one, with both ends included", () => {
  expect(between(planets, 2, 2)).toEqual(["Venus"]);
  expect(between(planets, 2, 4)).toEqual(["Venus", "Earth", "Mars"]);
  expect(between(planets, 4, 2)).toEqual(["Venus", "Earth", "Mars"]);
  expect(between([..."banana"], 2, 4).join("")).toBe("ana");
  expect(indexCode("p", 5, 2, 2)).toEqual(["p[2]", "p[-4]"]);
  expect(indexCode("p", 5, 5, 4)).toEqual(["p[4:5]", "p[-2:-1]"]);
});

test("a chain's steps", () => {
  const run = (...steps: number[]) => {
    const start = [5, 3, 8, 1, 6].map((value, from) => ({ value, from }));
    return steps.reduce((items, n) => CHAIN[n].run(items), start).map((i) => i.value);
  };
  expect(run(0)).toEqual([5, 8, 6]);
  expect(run(0, 1)).toEqual([10, 16, 12]);
  expect(run(2, 1, 0, 3)).toEqual([16, 12, 10, 6]);
  expect(run(2, 4)).toEqual([1, 3, 5]);
});

test("jobs take as long as the slowest, or as all of them", () => {
  expect(schedule([300, 200, 400], true).map((t) => t.end)).toEqual([300, 200, 400]);
  expect(schedule([300, 200, 400], false).map((t) => t.end)).toEqual([300, 500, 900]);
});
