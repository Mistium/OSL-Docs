import { expect, test } from "bun:test";
import { cutSteps, parseValue, readSteps } from "../src/lib/trace";

test("a value reads back as what it was", () => {
  expect(parseValue("[1,2]")).toMatchObject({ kind: "array", items: [{ text: "1" }, { text: "2" }] });
  expect(parseValue('{"a":true}').kind).toBe("object");
  expect(parseValue('"hi"')).toEqual({ kind: "string", text: "hi" });
  expect(parseValue("null").kind).not.toBe("string");
});

test("output with no reports in it is all output", () => {
  const read = readSteps("plain\n");
  expect(read.steps).toEqual([]);
  expect(read.output).toBe("plain\n");
  expect(cutSteps("plain\n", 5)).toBe("plain\n");
});

test("a result that failed is shown as an error", () => {
  expect(parseValue("error")).toEqual({ kind: "plain", text: "error" });
});
