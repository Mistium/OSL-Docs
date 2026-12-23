/* Step through: a copy of a program that reports, before each statement, the
   line it's about to run and the variables it can see. Plain functions with
   no DOM, so the build and the browser share them.

   instrument() adds a `log` before each statement the syntax tree lists, and
   steps() reads those reports back out of what the program printed. The
   program itself is not changed, so it prints what it always does. */

/* The compiler's syntax tree, as `osl transpile --target ast` writes it. */
export type Node = {
  type: string;
  data?: unknown;
  line?: number;
  left?: Node;
  right?: Node;
  parameters?: Node[];
  final?: Node;
  static?: unknown;
  cases?: unknown;
  set_type?: string;
  destructureTargets?: { Name?: string; Children?: unknown[] }[];
};
type Statement = Node[];

const START = "\u0001";
const SEP = "\u0002";
const START_OSL = "\\u{1}";
const SEP_OSL = "\\u{2}";
const HELPERS = ["def osl_leave() (", "  osl_depth --", ")"];

/* Declarations of what a program is made of, which nothing steps through. */
const DECLARES = new Set([
  "import",
  "struct",
  "class",
  "enum",
  "interface",
  "type",
  "extern",
  "module",
]);
const BODY_ONLY = new Set(["struct", "class", "interface", "enum"]);
/* Statements that read `word name`, as `int count` does without declaring. */
const COMMANDS = new Set([
  "log",
  "return",
  "throw",
  "defer",
  "if",
  "while",
  "loop",
  "for",
  "switch",
  "case",
  "assert",
]);
/* Types whose values are machinery, not something to look at. */
const OPAQUE = /\bdef\s*\(|\b(thread|sync|net|serve|ws|window|raylib|process|db|tui)\./;

/* Lines that go on with a statement from an earlier line. */
const CONTINUES = /^\s*([)\]}]|case\b|default\b|else\b|catch\b|then\b|\.|$)/;

function topLevelSplit(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if ("([{<".includes(text[i])) depth++;
    else if (")]}>".includes(text[i]) && text[i - 1] !== "-") depth--;
    else if (text[i] === "," && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((p) => p.trim()).filter(Boolean);
}

/* The names of a function's parameters: "int n, string s = 1" gives n and s. */
export function parameterNames(text: string): string[] {
  return topLevelSplit(text).flatMap((p) => {
    if (OPAQUE.test(p) || /\bconst\b/.test(p)) return [];
    const name = p.replace(/=.*$/s, "").trim().match(/(\w+)$/)?.[1];
    return name ? [name] : [];
  });
}

/* The names bound to constants among parameters or statements, with the type
   of each. The compiler won't hand a const array or object to anything that
   could change it, and a report would. */
type Constants = Map<string, string>;

const SCALAR = /^(string|int|number|float|byte|uint8|boolean|bool)$/;

/* What a loop over a constant of this type gives each time round, or null
   when that is safe to report. A type nobody wrote down could hold anything. */
function heldBy(type: string): string | null {
  const whole = type.match(/^const<(.*)>$/s)?.[1] ?? type;
  if (SCALAR.test(whole)) return null;
  const item = whole.match(/^(.*)\[\]$/s)?.[1] ??
    topLevelSplit(whole.match(/^map<(.*)>$/s)?.[1] ?? "").at(-1) ?? "";
  return SCALAR.test(item) ? null : item;
}

function constantParameters(text: string): Constants {
  const found: Constants = new Map();
  for (const p of topLevelSplit(text)) {
    const [, type, name] = p.replace(/=.*$/s, "").trim().match(/^(const<.*>)\s*(\w+)$/s) ?? [];
    if (name) found.set(name, type);
  }
  return found;
}

/* A function being written, where a call is a `fnc` named for what it calls. */
const isFunction = (node: Node | undefined) => node?.type === "fnc" && node.data === "@function";

const isVar = (node: Node | undefined): node is Node & { data: string } =>
  node?.type === "var" && typeof node.data === "string";

/* Whether a statement declares a constant that holds more than one value. */
const constant = (statement: Statement) => {
  const type = statement.find((n) => n.set_type)?.set_type ?? "";
  return type.startsWith("const<") || (statement[0]?.data === "const" && !/^(int|number|string|boolean)$/.test(type));
};

/* The names a statement declares for the statements after it. */
function declared(statement: Statement): string[] {
  const names: string[] = [];
  const word = statement[0]?.type === "cmd" ? String(statement[0].data) : "";
  const at = word === "const" || word === "export" ? 1 : 0;
  const first = statement[at];
  if (!first) return names;
  if (first.type === "asi" && first.set_type && isVar(first.left) && !isFunction(first.right)) {
    // The compiler won't hand a const array or object to anything that could
    // change it, and a report would. An iterator shows as nothing.
    const { set_type } = first;
    if (!constant(statement) && !/^iter</.test(set_type) && !OPAQUE.test(set_type)) names.push(first.left.data);
  }
  if (first.type === "dtr") {
    const each = (targets: Node["destructureTargets"]) => {
      for (const t of targets ?? []) {
        if (t?.Name && !t.Children?.length) names.push(t.Name);
        each(t?.Children as Node["destructureTargets"]);
      }
    };
    each(first.destructureTargets);
  }
  // `int count`, with no value yet.
  const second = statement[at + 1];
  if (first.type === "cmd" && isVar(second) && statement.length === at + 2) {
    const type = String(first.data);
    if (!COMMANDS.has(type) && !DECLARES.has(type) && !OPAQUE.test(type)) names.push(second.data);
  }
  return names;
}

/* Every name a function's body declares for itself, however deep, leaving out
   the functions inside it. */
function declaredWithin(value: unknown, names = new Set<string>()): Set<string> {
  if (Array.isArray(value)) {
    const [first, second] = value as Statement;
    if (first?.type === "cmd" && isVar(second) && (first.data === "for" || !COMMANDS.has(String(first.data)))) {
      names.add(second.data);
    }
    value.forEach((v) => declaredWithin(v, names));
  } else if (value && typeof value === "object") {
    const node = value as Node;
    if (isFunction(node)) return names;
    if (node.type === "asi" && node.set_type && isVar(node.left)) names.add(node.left.data);
    if (node.type === "dtr") declared([node]).forEach((n) => names.add(n));
    Object.values(node).forEach((v) => declaredWithin(v, names));
  }
  return names;
}

const bodyOf = (node: Node): Statement[] | null => (node.type === "blk" && Array.isArray(node.data) ? (node.data as Statement[]) : null);

/* `depth` is the variable in the copy that has how deep this call is. */
type Scope = { fn: string; names: string[]; constants: Constants; depth?: string };

export type Instrumented = {
  code: string;
  /* The line of the program that each line of the copy came from, by index. */
  lines: number[];
};

export function instrument(source: string, tree: Statement[]): Instrumented | null {
  const lines = source.split("\n");
  const before = new Map<number, string>();
  const rewritten = new Map<number, string>();
  let calls = false;
  // Depth counts calls, which only means something when one runs at a time.
  const concurrent = /std:(thread|sync|cron|events)|\basync\b/.test(source);

  // A result that failed throws when it's written out, and only the compiler
  // knows which variables hold one, so each value is tried.
  const results = /\btry\b|tryAs|\bresult<|\berr\(|std:/.test(source);
  const shown = (name: string) => {
    const value = `{v: ${name}}.toStr()`;
    return results ? `try(${value}).unwrapOr("{\\"v\\":error}")` : value;
  };

  // Generators and threads have nothing to show.
  const handles = new Set(
    [...source.matchAll(/\basync\s+(\w+)|\bdef\s+(\w+)[^\n]*\)\s*iter</g)].map((m) => m[1] ?? m[2]),
  );
  const isHandle = (node: Node | undefined): boolean =>
    node?.type === "fnc" && typeof node.data === "string" && handles.has(node.data);

  const report = (line: number, scope: Scope) => {
    const names = [...new Set(scope.names)].filter((n) => n !== "_");
    const depth = concurrent || !scope.fn ? '"0"' : `${scope.depth}.toStr()`;
    const values = names.map((n) => ` ++ "${SEP_OSL}${n}=" ++ ${shown(n)}`).join("");
    // A generator is still counted while it's paused, so whatever runs next
    // puts the count back to its own depth before it calls anything.
    const count = concurrent ? "" : `osl_depth = ${scope.depth ?? 0}\n`;
    return `${count}log "${START_OSL}${line}${SEP_OSL}${scope.fn}${SEP_OSL}" ++ ${depth}${values}`;
  };

  const enter = (scope: Scope) => `osl_depth ++\nint ${scope.depth} = osl_depth\ndefer osl_leave()`;

  const put = (line: number, scope: Scope): boolean => {
    const text = lines[line - 1];
    if (text === undefined || before.has(line) || CONTINUES.test(text)) return false;
    before.set(line, report(line, scope));
    return true;
  };

  const block = (statements: Statement[], outer: Scope, how: "run" | "members" | "function") => {
    const scope: Scope = { ...outer, names: [...outer.names], constants: new Map(outer.constants) };
    // Functions can read a constant that comes after them.
    for (const statement of statements) {
      const at = statement.find((n) => n.type === "asi" && isVar(n.left));
      if (at && constant(statement)) scope.constants.set(String(at.left!.data), at.set_type ?? "");
    }
    let entered = how !== "function";
    for (const statement of statements) {
      const first = statement[0];
      if (!first) continue;
      const line = first.line ?? 0;
      const command = first.type === "cmd" ? String(first.data) : "";
      const names = first.type === "asi" && !first.set_type && isFunction(first.right);
      const defines = DECLARES.has(command) || names;
      const label = command === "case" || command.startsWith("default");
      // What one case declares is gone by the next.
      if (label) scope.names = [...outer.names];
      if (how !== "members" && !defines && !label && line) {
        if (put(line, scope) && !entered) {
          entered = true;
          if (!concurrent) {
            calls = true;
            before.set(line, `${enter(scope)}\n${before.get(line)}`);
          }
        }
      }
      inside(statement, scope, BODY_ONLY.has(command));
      if (how !== "members" && !isHandle(first.right)) {
        const names = declared(statement);
        scope.names.push(...names);
        names.forEach((n) => scope.constants.delete(n));
      }
    }
  };

  /* `def f(int n) int -> n + 1` has nowhere to put a report, so the copy
     spells it out: ( report, then return n + 1 ). */
  const arrow = (line: number, scope: Scope) => {
    const text = lines[line - 1];
    const parts = text?.match(/^(\s*def\s+\w.*\)\s*[\w[\]<>?|. ]+?)\s*->\s*(\S.*)$/);
    if (!parts || rewritten.has(line) || before.has(line) || /\($/.test(parts[2])) return;
    calls ||= !concurrent;
    const entry = concurrent ? "" : `${enter(scope)}\n`;
    rewritten.set(line, `${parts[1]} (\n${entry}${report(line, scope)}\nreturn ${parts[2]}\n)`);
  };

  /* The blocks within a statement: loop bodies, branches, functions. */
  const inside = (statement: Statement, scope: Scope, members: boolean) => {
    const [first] = statement;
    let within = scope;
    if (first?.type === "cmd" && first.data === "for") {
      const text = lines[(first.line ?? 1) - 1] ?? "";
      const loop = text.match(/\bfor\s+(\w+)(?:\s*,\s*(\w+))?/)?.slice(1).filter(Boolean) ?? [];
      const constants = new Map(scope.constants);
      loop.forEach((n) => constants.delete(n));
      // What a constant holds can't be handed on either, only its position.
      const over = scope.constants.get(text.match(/\bin\s+(\w+)/)?.[1] ?? "");
      const held = over === undefined ? null : heldBy(over);
      const kept = held === null ? loop : loop.slice(0, -1);
      if (held !== null && loop.length) constants.set(loop.at(-1)!, held);
      within = { ...scope, names: [...scope.names.filter((n) => !loop.includes(n)), ...kept], constants };
    }
    for (const node of statement) walk(node, within, members, "");
  };

  const walk = (value: unknown, scope: Scope, members: boolean, name: string): void => {
    if (Array.isArray(value)) return value.forEach((v) => walk(v, scope, members, name));
    if (!value || typeof value !== "object") return;
    const node = value as Node;
    if (isFunction(node)) {
      const [parameters, body] = node.parameters ?? [];
      const own = typeof parameters?.data === "string" ? parameterNames(parameters.data) : [];
      const statements = body && bodyOf(body);
      if (statements) {
        const constants = new Map(scope.constants);
        own.forEach((n) => constants.delete(n));
        if (typeof parameters?.data === "string") {
          constantParameters(parameters.data).forEach((type, n) => constants.set(n, type));
        }
        // One written inside another can see that one's variables, but not
        // use a name before declaring its own. The program's own variables
        // are on show already.
        const mine = declaredWithin(statements);
        [...own, ...constants.keys()].forEach((n) => mine.add(n));
        const around = scope.fn ? scope.names.filter((n) => !mine.has(n)) : [];
        const here: Scope = {
          fn: name.replace(/\s*<.*$/s, "") || "def",
          names: [...around, ...own],
          constants,
          depth: `osl_at_${node.line}`,
        };
        // An arrow's expression is on the line that opens it.
        if (statements[0]?.[0]?.line === node.line) arrow(node.line!, here);
        else block(statements, here, "function");
      } else walk(body, scope, false, "");
      return;
    }
    const statements = bodyOf(node);
    if (statements) return block(statements, scope, members ? "members" : "run");
    if (node.type === "opr" && node.data === "catch") {
      walk(node.left, scope, false, "");
      const caught = (node.parameters ?? []).filter(isVar).map((p) => p.data);
      return walk(node.right, { ...scope, names: [...scope.names, ...caught] }, false, "");
    }
    const target = node.type === "asi" && isVar(node.left) ? node.left.data : "";
    walk(node.left, scope, false, "");
    walk(node.right, scope, false, target);
    for (const key of ["parameters", "final", "static", "cases", "data"] as const) walk(node[key], scope, false, "");
  };

  block(tree, { fn: "", names: [], constants: new Map() }, "run");
  if (before.size + rewritten.size < 2) return null;
  const out: string[] = [];
  const from: number[] = [];
  const add = (text: string, line: number) => {
    out.push(text);
    from.push(...text.split("\n").map(() => line));
  };
  if (!concurrent) add(["int osl_depth = 0", ...(calls ? HELPERS : [])].join("\n"), 1);
  lines.forEach((text, n) => {
    const added = before.get(n + 1);
    if (added) add(added, n + 1);
    add(rewritten.get(n + 1) ?? text, n + 1);
  });
  add(`log "${START_OSL}0${SEP_OSL}${SEP_OSL}" ++ "0"`, lines.length);
  return { code: out.join("\n"), lines: from };
}

/* What a run of the copy printed, with an error that stopped it naming the
   program's own lines instead of the copy's. */
export function restoreLines(raw: string, lines: number[]): string {
  const start = raw.lastIndexOf(START);
  const at = start < 0 ? 0 : raw.indexOf("\n", start) + 1;
  if (start >= 0 && at === 0) return raw;
  const own = (line: string) => String(lines[Number(line) - 1] ?? line);
  const last = raw
    .slice(at)
    .replace(/^ *\|\n *(\d+) \|(.*)\n *\|/gm, (_, line: string, code: string) => {
      const to = own(line);
      const margin = " ".repeat(to.length + 2);
      return `${margin}|\n ${to} |${code}\n${margin}|`;
    })
    .replace(/\b(in|at): (\S+\.osl):(\d+)/g, (_, word: string, file: string, line: string) => `${word}: ${file}:${own(line)}`);
  return raw.slice(0, at) + last;
}

/* A value as `toStr` writes it, taken apart so it can be drawn. */
export type Value =
  | { kind: "array"; items: Value[] }
  | { kind: "object"; entries: [string, Value][] }
  | { kind: "string" | "plain"; text: string };

export function parseValue(text: string): Value {
  let at = 0;
  const string = (): string => {
    const end = /"(?:[^"\\]|\\.)*"/y;
    end.lastIndex = at;
    const found = end.exec(text)?.[0];
    if (!found) throw new Error("not a string");
    at += found.length;
    return JSON.parse(found) as string;
  };
  const value = (): Value => {
    if (text[at] === '"') return { kind: "string", text: string() };
    if (text[at] === "[") {
      const items: Value[] = [];
      at++;
      while (text[at] !== "]") {
        items.push(value());
        if (text[at] === ",") at++;
        else if (text[at] !== "]") throw new Error("not an array");
      }
      at++;
      return { kind: "array", items };
    }
    if (text[at] === "{") {
      const entries: [string, Value][] = [];
      at++;
      while (text[at] !== "}") {
        const key = string();
        if (text[at++] !== ":") throw new Error("not an object");
        entries.push([key, value()]);
        if (text[at] === ",") at++;
        else if (text[at] !== "}") throw new Error("not an object");
      }
      at++;
      return { kind: "object", entries };
    }
    // Numbers, booleans, null, and OSL's own forms: set{1, 2}, def(int) int.
    const start = at;
    let depth = 0;
    for (; at < text.length; at++) {
      if ("([{".includes(text[at])) depth++;
      else if (depth === 0 && ",]}".includes(text[at])) break;
      else if (")]}".includes(text[at])) depth--;
    }
    if (at === start) throw new Error("no value");
    return { kind: "plain", text: text.slice(start, at) };
  };
  try {
    const parsed = value();
    if (at === text.length) return parsed;
  } catch {
    // Something this doesn't know how to draw is still worth reading.
  }
  return { kind: "plain", text };
}

export type Frame = {
  /* The function's name, or "" for the program itself. */
  name: string;
  /* The line it's on, or paused at while a call it made runs. */
  line: number;
  values: [string, string][];
};

export type Step = {
  /* The line about to run, or 0 once the program has finished. */
  line: number;
  /* The calls it's in the middle of, the program first. */
  frames: Frame[];
  /* How much of the output had been printed. */
  printed: number;
};

/* The report that stands for the ones a recording leaves out. */
const CUT = `${START}cut\n`;

/* The first `most` steps of a run, for a program that takes more than anyone
   would step through. */
export function cutSteps(raw: string, most: number): string {
  let at = -1;
  for (let n = 0; n <= most; n++) {
    at = raw.indexOf(START, at + 1);
    if (at < 0) return raw;
  }
  return raw.slice(0, at) + CUT;
}

export type Steps = {
  steps: Step[];
  output: string;
  /* How the last step came to be the last: the program finished, there were
     too many to keep, or it stopped early, as one does on an error. */
  end: "done" | "cut" | "stopped";
};

/* The steps a run of an instrumented program reported, and what the program
   itself printed. Every run gets a last step, after its last line. */
export function readSteps(raw: string): Steps {
  const steps: Step[] = [];
  let output = "";
  let frames: Frame[] = [];
  let from = 0;
  let how: Steps["end"] = "stopped";
  while (from < raw.length) {
    const start = raw.indexOf(START, from);
    if (start < 0) {
      output += raw.slice(from);
      break;
    }
    output += raw.slice(from, start);
    const end = raw.indexOf("\n", start);
    // Half a report: the run was cut off in the middle of one.
    if (end < 0) break;
    const [line, name, depth, ...values] = raw.slice(start + 1, end).split(SEP);
    from = end + 1;
    if (line === "cut") {
      how = "cut";
      break;
    }
    if (line === "0") {
      how = "done";
      frames = frames.slice(0, 1);
      steps.push({ line: 0, frames, printed: output.length });
      continue;
    }
    const frame: Frame = {
      name,
      line: Number(line),
      values: values.map((v) => {
        const eq = v.indexOf("=");
        // As {"v":…}, which writes every kind of value the same way.
        return [v.slice(0, eq), v.slice(eq + 1 + '{"v":'.length, -1)];
      }),
    };
    frames = [...frames.slice(0, Number(depth)), frame];
    steps.push({ line: frame.line, frames, printed: output.length });
  }
  if (how !== "done" && steps.length) steps.push({ line: 0, frames, printed: output.length });
  return { steps, output, end: how };
}
