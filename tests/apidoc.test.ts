import { expect, test } from "bun:test";
import { docParts, summary } from "../src/lib/apidoc";
import { parsePage, examplesOf } from "../src/lib/markdown";
import { contentFiles, loadAPI, slugOf } from "../vite/content";
import { memberExamples, writtenMembers } from "../vite/members";
import { readFileSync } from "node:fs";

test("a doc comment reads as a description", () => {
  const doc = "clamp limits value to a range. Options: loose (boolean) allows more. Fails with ValueError if min is over max.";
  expect(docParts(doc, "clamp").map((p) => p.kind)).toEqual(["text", "options", "errors"]);
  expect(summary(doc, "clamp")).toBe("Limits value to a range");
  expect(docParts("url is the address of it.", "url")[0].text).toBe("The address of it.");
});

const packages = contentFiles()
  .map((file) => ({ slug: slugOf(file), page: parsePage(readFileSync(file, "utf8")) }))
  .filter(({ page }) => page.meta.package);
const apis = new Map(loadAPI().packages.map((p) => [p.import.slice(4), p]));

test("every package's page has a line of it in use, taken from a program that compiles", () => {
  for (const { slug, page } of packages) {
    const written = (writtenMembers().get(page.meta.package) ?? []).map((w) => w.example);
    const code = [...examplesOf(page.blocks), ...written].filter((e) => e.mode !== "error" && e.mode !== "fragment");
    const found = code.some((e) => e.files.some((f) => f.code.includes(page.meta.glance)));
    expect([slug, Boolean(page.meta.glance), found]).toEqual([slug, true, true]);
  }
});

test("every member written about exists, and every member has an example", () => {
  const without: string[] = [];
  for (const { page } of packages) {
    const api = apis.get(page.meta.package);
    if (!api) continue;
    const examples = memberExamples(api, page.blocks, {});
    const real = [
      ...api.functions.map((f) => f.name),
      ...api.types.flatMap((t) => t.methods.map((m) => `${t.name.replace(/^.*\./, "")}.${m.name}`)),
    ];
    for (const { names } of writtenMembers().get(page.meta.package) ?? []) {
      for (const name of names) expect(real).toContain(name);
    }
    without.push(...real.filter((name) => !examples[name]).map((name) => `${page.meta.package} ${name}`));
  }
  // Children is what <children/> stands for; nobody holds one to call add on.
  expect(without).toEqual(["ui Children.add"]);
});

test("a member's example calls it", () => {
  const wrong: string[] = [];
  for (const [name, written] of writtenMembers()) {
    for (const { names, code } of written) {
      for (const member of names) {
        const last = member.replace(/^.*\./, "");
        if (!new RegExp(`\\b${last}\\b`).test(code)) wrong.push(`${name} ${member}`);
      }
    }
  }
  expect(wrong).toEqual([]);
});
