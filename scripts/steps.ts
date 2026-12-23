/* Records each step of the examples in the lessons, tutorials, language
   reference and home page, in generated/steps.json, so Step through opens at once instead
   of building the program first. Run it after scripts/examples.ts.

     bun scripts/steps.ts            record new and changed examples
     bun scripts/steps.ts --check    record nothing; fail if any is missing
     bun scripts/steps.ts learn/     only pages whose path starts so

   Each example is run as a copy that reports its steps (src/lib/trace.ts),
   which must print what the example itself was recorded printing. One that
   has nothing to step through is recorded as null. */

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { examplesOf, parsePage, type Example } from "../src/lib/markdown.ts";
import { cutSteps, instrument, readSteps, restoreLines } from "../src/lib/trace.ts";
import { PROGRAMS } from "../src/landing/home.ts";
import { STEPS, contentFiles, loadRecordings, readJSON, slugOf } from "../vite/content.ts";
import { OSL, cleanPaths, exec, loadCompiler, pin, strip } from "./osl.ts";

const MOST_STEPS = 300;
/* Packages' own pages build their steps in the browser: there are many, and
   what matters there is the call, not the order things run in. */
const AREAS = /^(learn|build|reference)(\/|$)/;

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const filters = args.filter((a) => !a.startsWith("--"));
const jobs = Number(process.env.EXAMPLE_JOBS) || Math.max(1, Math.min(8, navigator.hardwareConcurrency ?? 4));

const wanted = new Map<string, { example: Example; slug: string }>();
for (const file of contentFiles()) {
  const slug = slugOf(file);
  if (!AREAS.test(slug) || (filters.length && !filters.some((f) => slug.startsWith(f)))) continue;
  for (const example of examplesOf(parsePage(readFileSync(file, "utf8")).blocks)) {
    if (example.mode === "run" && example.files.length === 1) wanted.set(example.id, { example, slug });
  }
}

if (!filters.length || filters.includes("home")) {
  for (const { sample } of PROGRAMS) {
    const { example } = sample;
    if (example.mode === "run") wanted.set(example.id, { example, slug: "home" });
  }
}

type Saved = { osl: string; steps: Record<string, string | null> };
const saved = readJSON<Saved>(STEPS, { osl: pin.version, steps: {} });
const steps = saved.osl === pin.version ? saved.steps : {};
const todo = [...wanted.values()].filter(({ example }) => !(example.id in steps));
if (checkOnly) {
  for (const { example, slug } of todo) {
    console.error(`✗ no steps: ${slug} (${example.files[0].code.split("\n")[0].slice(0, 60)})`);
  }
  console.log(`${wanted.size - todo.length} of ${wanted.size} examples have their steps recorded`);
  process.exit(todo.length ? 1 : 0);
}

const browser = await loadCompiler();
const recorded = loadRecordings();
const scratch = join(tmpdir(), `osl-docs-steps-${process.pid}`);

async function record(example: Example): Promise<string | null> {
  const { name, code } = example.files[0];
  const request = JSON.stringify({ files: { [name]: code }, entry: name });
  const { tree, error } = JSON.parse(browser.oslTree(request));
  if (error) throw new Error(error);
  const copy = instrument(code, tree);
  if (!copy) return null;
  const dir = join(scratch, example.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, name), copy.code);
  const built = await exec([OSL, "compile", name, "-o", "app"], dir, 180_000);
  if (built.code !== 0) throw new Error(`the copy doesn't compile:\n${strip(built.out, dir)}`);
  const ran = await exec(["./app"], dir, 20_000, example.stdin ?? "");
  if (ran.timedOut) throw new Error("the copy didn't finish within 20 seconds");
  const raw = restoreLines(cleanPaths(ran.out, dir), copy.lines);
  const { output } = readSteps(raw);
  const expected = recorded[example.id]?.output;
  if (!example.varies && output !== expected) {
    throw new Error(`the copy printed something else:\n--- expected\n${expected}\n--- got\n${output}`);
  }
  return cutSteps(raw, MOST_STEPS);
}

console.log(`${wanted.size} examples, ${todo.length} to record, ${jobs} at a time`);
let failed = 0;
const queue = [...todo];
try {
  await Promise.all(
    Array.from({ length: jobs }, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        try {
          steps[job.example.id] = await record(job.example);
        } catch (error) {
          failed++;
          const first = job.example.files[0].code.split("\n")[0].slice(0, 70);
          console.error(`\n✗ ${job.slug}: ${first}\n  ${(error as Error).message.replace(/\n/g, "\n  ")}`);
        }
      }
    }),
  );
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
const kept: Record<string, string | null> = {};
for (const id of Object.keys(steps).sort()) if (filters.length || wanted.has(id)) kept[id] = steps[id];
writeFileSync(STEPS, `${JSON.stringify({ osl: pin.version, steps: kept } satisfies Saved, null, 1)}\n`);
console.log(`${todo.length - failed} recorded, ${failed} failed`);
process.exit(failed ? 1 : 0);
