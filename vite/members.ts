/* An example for each member of a package, for its reference. The ones in
   members/<package>.md were written for a member; the rest come from the
   package's own page, as the statement in one of its examples that calls the
   member, found by following types from the package's functions. */

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { exampleKey, plain, type Block, type Example } from "../src/lib/markdown.ts";
import type { APIMethod, MemberExample, PackageAPI, Recorded } from "../src/lib/types.ts";
import { ROOT } from "./content.ts";

export const MEMBERS = join(ROOT, "members");

/* `Type.method`, or a function's own name. */
export const memberKey = (type: string, name: string) => (type ? `${type.replace(/^.*\./, "")}.${name}` : name);

type Written = { names: string[]; code: string; example: Example };

const packageOf = (file: string) => file.replace(/\.md$/, "").replace(/^encodings-/, "encodings/");

/* The whole program: the example in its setup, with its imports at the top. */
function whole(code: string, setup: string | null, name: string): string {
  const imports = code.match(/^import .*$/gm) ?? [];
  const rest = code.replace(/^import .*\n?/gm, "").replace(/^\n+/, "");
  const lines = (setup ?? "").split("\n");
  const at = lines.findIndex((l) => l.trim() === "...");
  const inside = (indent: string) => rest.replace(/^(?=.)/gm, indent);
  if (at < 0) lines.push(rest);
  else lines[at] = inside(lines[at].match(/^\s*/)![0]);
  const body = lines.join("\n").trim();
  const needed = [`import "std:${name}"`, ...imports].filter((i, n, all) => !body.includes(i) && all.indexOf(i) === n);
  return [...needed, body.startsWith("import") || !needed.length ? "" : "\n", body].filter(Boolean).join("\n").replace(/\n{3,}/g, "\n\n");
}

function parseMembers(source: string, name: string): Written[] {
  const out: Written[] = [];
  let setup: string | null = null;
  let names: string[] = [];
  for (const m of source.matchAll(/^## (.+)$|^```osl(.*)\n([\s\S]*?)^```$/gm)) {
    if (m[1]) {
      names = m[1].split(",").map((n) => n.trim());
      continue;
    }
    const flags = m[2].trim().split(/\s+/).filter(Boolean);
    const code = m[3].replace(/\n$/, "");
    if (flags.includes("setup")) {
      setup = code;
      continue;
    }
    const example = {
      files: [{ name: "main.osl", code: whole(code, setup, name) }],
      mode: flags.includes("norun") ? ("norun" as const) : ("run" as const),
      varies: flags.includes("varies"),
    };
    out.push({ names, code, example: { id: exampleKey(example), ...example } });
  }
  return out;
}

let cache: { stamp: string; packages: Map<string, Written[]> } | null = null;

/* Every written example, by package. */
export function writtenMembers(): Map<string, Written[]> {
  const files = readdirSync(MEMBERS).filter((f) => f.endsWith(".md") && f !== "README.md");
  const sources = files.map((f) => readFileSync(join(MEMBERS, f), "utf8"));
  const stamp = sources.join("\0");
  if (cache?.stamp === stamp) return cache.packages;
  const packages = new Map(files.map((f, n) => [packageOf(f), parseMembers(sources[n], packageOf(f))]));
  cache = { stamp, packages };
  return packages;
}

/* ---------- Members a page's examples already call ---------- */

type Types = Map<string, Map<string, APIMethod>>;
/* A type as the reference writes it, down to the package's own type in it. */
type Of = { type: string; list: boolean };

function typeOf(written: string | undefined, types: Types): Of | null {
  if (!written) return null;
  const inner = written.replace(/^result<(.*), error>$/, "$1").replace(/^iter<(.*)>$/, "$1[]");
  const list = inner.endsWith("[]");
  const type = inner.replace(/\[\]$|\?$/g, "").replace(/^\*/, "");
  return types.has(type) ? { type, list } : null;
}

/* The end of a bracketed part that starts at `at`, minding strings. */
function skip(code: string, at: number): number {
  let depth = 0;
  for (let i = at; i < code.length; i++) {
    const c = code[i];
    if (c === '"' || c === "`") {
      for (i++; i < code.length && code[i] !== c; i++) if (code[i] === "\\") i++;
    } else if ("([{".includes(c)) depth++;
    else if (")]}".includes(c) && --depth === 0) return i + 1;
  }
  return code.length;
}

/* The statement around an offset: its lines, up to where its brackets close. */
function statement(code: string, at: number): string {
  let start = code.lastIndexOf("\n", at - 1) + 1;
  // A chain that goes on over lines starts at the line it's chained to.
  while (/^\s*\./.test(code.slice(start)) && start > 0) start = code.lastIndexOf("\n", start - 2) + 1;
  let end = start;
  while (end < code.length && (end === start || code[end] !== "\n" || /^\n\s*\./.test(code.slice(end)))) {
    if ('"`([{'.includes(code[end])) {
      if (code[end] === '"' || code[end] === "`") {
        const quote = code[end++];
        while (end < code.length && code[end] !== quote) end += code[end] === "\\" ? 2 : 1;
        end++;
      } else end = skip(code, end);
    } else end++;
  }
  const lines = code.slice(start, end).split("\n");
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)![0].length));
  return lines.map((l) => l.slice(indent)).join("\n").trimEnd();
}

/* Every member a program calls, with the statement that calls it. */
export function usesOf(code: string, api: PackageAPI): [string, string][] {
  const types: Types = new Map(api.types.map((t) => [t.name, new Map(t.methods.map((m) => [m.name, m]))]));
  const functions = new Map(api.functions.map((f) => [f.name, f]));
  const uses: [string, string][] = [];
  const vars = new Map<string, Of>();
  for (const m of code.matchAll(/\*(\w+\.\w+)(\[\])?\??\s+(\w+)/g)) {
    if (types.has(m[1])) vars.set(m[3], { type: m[1], list: Boolean(m[2]) });
  }
  // What the calls after a name come to, recording each one.
  const follow = (from: number, start: Of | null, isPackage: boolean): { of: Of | null; end: number } => {
    let of = start;
    let at = from;
    let first = isPackage;
    for (;;) {
      if (code[at] === "[" && of?.list) {
        at = skip(code, at);
        of = { ...of, list: false };
        continue;
      }
      if (code[at] === "!" && of) {
        at++;
        continue;
      }
      const next = /^\s*\.(\w+)/.exec(code.slice(at, at + 200));
      if (!next) return { of, end: at };
      const call = code[at + next[0].length] === "(";
      const [, name] = next;
      const member: APIMethod | undefined = first ? functions.get(name) : of && !of.list ? types.get(of.type)?.get(name) : undefined;
      if (member) uses.push([memberKey(first ? "" : of!.type, name), statement(code, at + next[0].length)]);
      else if (!of || !/^(unwrap|unwrapOr|expect|then)$/.test(name)) return { of: null, end: at };
      at += next[0].length;
      if (call) at = skip(code, at);
      if (member) of = typeOf(member.returns, types);
      first = false;
    }
  };
  const quoted = /"(?:[^"\\]|\\.)*"|\/\/.*/g;
  const bare = code.replace(quoted, (s) => " ".repeat(s.length));
  for (const m of bare.matchAll(/(?<![\w.])([A-Za-z_]\w*)(?=\s*[.[!])/g)) {
    const isPackage = m[1] === api.name && !vars.has(m[1]);
    const known = vars.get(m[1]) ?? null;
    if (!isPackage && !known) continue;
    const { of } = follow(m.index + m[1].length, known, isPackage);
    if (!of) continue;
    const before = bare.slice(bare.lastIndexOf("\n", m.index) + 1, m.index);
    const assigned = before.match(/(?:auto|const|\w+\??)\s+(\w+)\s*=\s*$/)?.[1];
    if (assigned) vars.set(assigned, of);
    const each = before.match(/for (?:\w+, )?(\w+) in $/)?.[1];
    if (each) vars.set(each, { ...of, list: false });
  }
  return uses;
}

/* What each `log` line printed, when the lines printed match them one for one. */
function printed(program: string, output: string | undefined): Map<string, string> {
  const logs = program.split("\n").filter((l) => /^\s*(log|print)\b/.test(l));
  const lines = output?.split("\n") ?? [];
  if (logs.length !== lines.length || logs.some((l) => /^\s|[[({]$/.test(l))) return new Map();
  return new Map(logs.map((l, n) => [l, lines[n]]));
}

/* The members of a package's page, each with an example if there is one. */
export function memberExamples(
  api: PackageAPI,
  blocks: Block[],
  recorded: Record<string, Recorded>,
): Record<string, MemberExample> {
  const out: Record<string, MemberExample> = {};
  let section = { id: "", text: "" };
  const visit = (list: Block[]) => {
    for (const b of list) {
      if (b.type === "heading" && b.level <= 3) section = { id: b.id, text: plain(b.text) };
      if (b.type === "steps") b.steps.forEach((s) => visit(s.blocks));
      if (b.type === "callout" || b.type === "details") visit(b.blocks);
      if (b.type !== "example" || b.example.mode === "error") continue;
      const { files, varies, id } = b.example;
      const output = files.length === 1 && !varies ? recorded[id]?.output.trimEnd() : undefined;
      const answers = printed(files[0].code, output);
      for (const file of files) {
        for (const [key, code] of usesOf(file.code, api)) {
          // The shortest statement says the most about the call itself.
          const lines = code.split("\n").length;
          if (lines > 9 || (out[key] && out[key].code.length <= code.length)) continue;
          const answer = answers.get(code);
          out[key] = { code, section, ...(answer ? { output: answer } : {}) };
        }
      }
    }
  };
  visit(blocks);
  for (const { names, code, example } of writtenMembers().get(api.import.slice(4)) ?? []) {
    const program = example.files[0].code;
    const output = recorded[example.id]?.output.trimEnd();
    const runs = example.mode === "run";
    // One example for a family of members would be the same long block under
    // each, so each shows the statement that calls it.
    const calls = names.length > 2 ? new Map(usesOf(program, api).reverse()) : null;
    const answers = printed(program, example.varies ? undefined : output);
    for (const name of names) {
      const call = calls?.get(name);
      const answer = call && answers.get(call);
      if (call) out[name] = { code: call, program, runs, ...(answer ? { output: answer } : {}) };
      else out[name] = { code, program, runs, ...(runs && !example.varies && output ? { output } : {}) };
    }
  }
  return out;
}
