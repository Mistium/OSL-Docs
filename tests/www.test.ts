import { expect, test } from "bun:test";
import worker from "../www/worker.js";
import { LINES } from "../src/landing/home.ts";

const goesTo = (url: string) => {
  const response = worker.fetch(new Request(url));
  return [response.status, response.headers.get("location")];
};

test("www sends every address to the same one on osl-lang.org", () => {
  expect(goesTo("http://www.osl-lang.org/")).toEqual([301, "https://osl-lang.org/"]);
  expect(goesTo("https://www.osl-lang.org/learn/arrays?a=1&b=%20x")).toEqual([
    301,
    "https://osl-lang.org/learn/arrays?a=1&b=%20x",
  ]);
  // A path that looks like another host must stay a path.
  expect(goesTo("https://www.osl-lang.org//example.com/x")).toEqual([
    301,
    "https://osl-lang.org//example.com/x",
  ]);
});

test("the lines the hero offers fit its one-line field", () => {
  for (const line of LINES) expect(line.sample.files["main.osl"]).not.toContain("\n");
});
