/* An OSL example. It reads like a code block until someone clicks into it,
   then it is an editor the compiler checks as they type. Run plays back the
   output recorded when the docs were built, or builds and runs edited code
   in the browser (lib/runner.ts). */

import type { ComponentChildren } from "preact";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import {
  AlignLeft,
  Check,
  Copy,
  ExternalLink,
  FileCode2,
  Footprints,
  Play,
  RotateCcw,
  Square,
  SquarePen,
} from "lucide-preact";
import { highlightCode, highlightHTML } from "../lib/highlight";
import { check, format, transpile, tree, warmCompiler, type FileMap } from "../lib/compiler";
import { run as runProgram } from "../lib/runner";
import type { Diagnostic, Recorded } from "../lib/types";
import type { Example } from "../lib/markdown";
import { instrument, readSteps, restoreLines, type Steps } from "../lib/trace";
import { Editor } from "./Editor";
import { StepThrough } from "./StepThrough";
import { playgroundHref } from "../lib/share";
import { OutputText } from "./OutputText";
import { changedLines, harnessStart, joinHarness, splitHarness } from "../lib/linediff";

/* The tab that holds a project step's harness: the code after `// try it`. */
const TRY = "try it";

type Output = { kind: "recorded" | "live" | "note" | "error"; text: string; exit?: number; diagnostics?: Diagnostic[]; note?: string };

export type ExampleProps = {
  example: Example;
  recorded?: Recorded;
  /* Called with the program's output whenever it runs, for exercises, and
     with null when a run of edited code starts, so an old result clears. */
  onOutput?: (output: string | null, edited: boolean, files: FileMap) => void;
  /* Show what it printed straight away. */
  showOutput?: boolean;
  /* Called with each check's diagnostics, for exercises. */
  onCheck?: (diagnostics: Diagnostic[], files: FileMap) => void;
  runLabel?: string;
  startEditing?: boolean;
  compact?: boolean;
  /* What the program is called on the page, when that isn't main.osl. */
  name?: string;
  /* Put what it printed beside the code, not under it. */
  beside?: boolean;
  /* What to show where the output goes, for a program that can't run here. */
  preview?: ComponentChildren;
  /* The program as the step before left it: lines this one adds are
     highlighted until the reader edits it. */
  previous?: string;
};

/* Room for a few hundred steps, each with its variables. */
const MAX_STEPS_OUTPUT = 512 * 1024;

const filesOf = (example: Example): FileMap => Object.fromEntries(example.files.map((f) => [f.name, f.code]));

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      class="icon-btn"
      title={done ? "Copied" : label}
      aria-label={done ? "Copied" : label}
      onClick={async () => {
        await navigator.clipboard?.writeText(text).catch(() => {});
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
    >
      {done ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
    </button>
  );
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function verdict({ errors, warnings }: { errors: number; warnings: number }): string {
  if (errors) return plural(errors, "error");
  return warnings ? `Compiles · ${plural(warnings, "warning")}` : "Compiles";
}

export function DiagnosticList({ diagnostics, onPick }: { diagnostics: Diagnostic[]; onPick?: (d: Diagnostic) => void }) {
  if (!diagnostics.length) return null;
  return (
    <ul class="diagnostics">
      {diagnostics.map((d, n) => (
        <li key={n} class={`diagnostic diagnostic--${d.severity}`}>
          <button type="button" class="diagnostic__where" onClick={() => onPick?.(d)} disabled={!onPick || !d.line}>
            {d.file && d.file !== "main.osl" ? `${d.file}:` : ""}
            {d.line ? `${d.line}:${(d.column ?? 0) + 1}` : d.severity}
          </button>
          <div class="diagnostic__body">
            <span class="diagnostic__message">{d.message}</span>
            {d.code && <span class="diagnostic__code">{d.code}</span>}
            {d.notes?.map((note, i) => (
              <p key={i} class="diagnostic__note">
                {note}
              </p>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

function OutputPanel({ output, onPick }: { output: Output; onPick?: (d: Diagnostic) => void }) {
  const errors = output.diagnostics?.filter((d) => d.severity === "error") ?? [];
  const warnings = output.diagnostics?.filter((d) => d.severity !== "error") ?? [];
  return (
    <div class={`output output--${output.kind}`} role="status" aria-live="polite">
      {errors.length > 0 && (
        <>
          <div class="output__label">Compiler</div>
          <DiagnosticList diagnostics={errors} onPick={onPick} />
        </>
      )}
      {output.text !== "" && (
        <>
          <div class="output__label">
            Output
            {output.exit !== undefined && output.exit !== 0 && <span class="output__exit">exit status {output.exit}</span>}
          </div>
          <OutputText text={output.text} />
        </>
      )}
      {output.text === "" && !errors.length && output.kind !== "note" && <div class="output__empty">The program printed nothing.</div>}
      {output.note && <p class="output__note">{output.note}</p>}
      {warnings.length > 0 && (
        <details class="output__warnings">
          <summary>
            {warnings.length} warning{warnings.length === 1 ? "" : "s"}
          </summary>
          <DiagnosticList diagnostics={warnings} onPick={onPick} />
        </details>
      )}
    </div>
  );
}

/* The most lines of output to show before anyone presses Run. */
const MOST_SHOWN = 14;

export function CodeExample({
  example,
  recorded,
  onOutput,
  onCheck,
  runLabel,
  startEditing = false,
  showOutput = false,
  compact = false,
  name = "main.osl",
  beside = false,
  preview,
  previous,
}: ExampleProps) {
  // A one-file program whose end tries it out shows that part in a tab of
  // its own; checks and runs put the two back together.
  const harness = useMemo(() => (example.files.length === 1 && example.mode !== "fragment" ? splitHarness(example.files[0].code) : null), [example.id]);
  const original = useMemo(() => (harness ? { [example.files[0].name]: harness.app, [TRY]: harness.harness } : filesOf(example)), [example.id]);
  const names = harness ? [example.files[0].name, TRY] : example.files.map((f) => f.name);
  const program = (fs: FileMap): FileMap => (harness ? { [names[0]]: joinHarness(harness, fs[names[0]], fs[TRY]) } : fs);
  const place = (ds: Diagnostic[], fs: FileMap): Diagnostic[] => {
    if (!harness) return ds;
    const start = harnessStart(harness, fs[names[0]]);
    return ds.map((d) => (d.line >= start ? { ...d, file: TRY, line: d.line - start + 1 } : { ...d, file: names[0] }));
  };
  const [files, setFiles] = useState<FileMap>(original);
  const [active, setActive] = useState(names[0]);
  const [editing, setEditing] = useState(startEditing);
  const [diagnostics, setDiagnostics] = useState<Diagnostic[] | null>(null);
  const [checking, setChecking] = useState(false);
  const recording = (): Output => ({
    kind: "recorded",
    text: recorded!.output,
    exit: recorded!.exit,
    diagnostics: recorded!.diagnostics && place(recorded!.diagnostics, original),
  });
  const atFirst = (): Output | null => {
    const short = recorded?.output && recorded.output.trimEnd().split("\n").length <= MOST_SHOWN;
    return showOutput && short && example.mode === "run" ? recording() : null;
  };
  const [output, setOutput] = useState<Output | null>(atFirst);
  const [busy, setBusy] = useState(false);
  // What a run of edited code is doing (downloading Go, compiling, running).
  const [status, setStatus] = useState("");
  const stopper = useRef<AbortController | null>(null);
  const [goSource, setGoSource] = useState<string | null>(null);
  const [focusLine, setFocusLine] = useState<{ line: number; at: number } | null>(null);
  const timer = useRef<number>(0);
  const [steps, setSteps] = useState<Steps | null>(() => (recorded?.trace ? readSteps(recorded.trace) : null));
  const [stepAt, setStepAt] = useState(0);
  const codeRef = useRef<HTMLPreElement>(null);

  const edited = names.some((n) => files[n] !== original[n]);
  const fragment = example.mode === "fragment";
  const canStep = example.mode === "run" && example.files.length === 1 && (edited || Boolean(recorded?.steps));
  const code = files[active] ?? "";
  const html = useMemo(() => highlightCode(code, "osl"), [code]);
  const added = useMemo(() => {
    if (previous === undefined || active !== names[0] || edited) return null;
    return changedLines(splitHarness(previous)?.app ?? previous, code);
  }, [previous, active, edited, code]);

  // Check as they type, a moment after they stop.
  useEffect(() => {
    if (!editing || fragment) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      setChecking(true);
      try {
        const result = await check(program(files), names[0]);
        const placed = place(result.diagnostics, files);
        setDiagnostics(placed);
        onCheck?.(placed, program(files));
      } catch {
        setDiagnostics(null);
      } finally {
        setChecking(false);
      }
    }, 350);
    return () => window.clearTimeout(timer.current);
  }, [files, editing]);

  useEffect(() => {
    if (goSource !== null) void showGo(true);
  }, [files]);

  /* Where the step's line is: a program with a harness has it in two tabs. */
  const stepLine = steps?.steps[stepAt]?.line ?? 0;
  const stepPlace = useMemo(() => {
    if (!stepLine) return null;
    const [at] = place([{ severity: "warning", message: "", line: stepLine, column: 0, length: 0 }], files);
    return { file: at.file ?? names[0], line: at.line };
  }, [stepLine, files]);
  useEffect(() => {
    if (stepPlace) setActive(stepPlace.file);
  }, [stepPlace]);
  // A long program scrolls in its own box while it's stepped through.
  useEffect(() => {
    const pre = codeRef.current;
    const mark = pre?.querySelector<HTMLElement>(".example__mark--step");
    if (!pre || !mark || pre.scrollHeight <= pre.clientHeight) return;
    const top = mark.offsetTop;
    if (top < pre.scrollTop + 30 || top > pre.scrollTop + pre.clientHeight - 80) {
      pre.scrollTop = top - pre.clientHeight / 2;
    }
  }, [stepPlace, active]);

  // Beside the code there's always room for the output, so it comes back.
  const closeSteps = () => {
    if (!steps) return;
    setSteps(null);
    if (beside && !edited) setOutput(atFirst());
  };

  const startEdit = () => {
    if (fragment || editing) return;
    closeSteps();
    warmCompiler();
    setEditing(true);
  };

  // Each run gets a number; a run that a newer run or a reset replaced
  // drops its result instead of showing it out of order.
  const runId = useRef(0);
  // Leaving the page stops a program still running, and a run still being
  // checked goes no further.
  useEffect(
    () => () => {
      runId.current++;
      stopper.current?.abort();
    },
    [],
  );
  const run = async () => {
    if (busy) return;
    const id = ++runId.current;
    const stale = () => id !== runId.current;
    const show = (next: Parameters<typeof setOutput>[0]) => {
      if (!stale()) setOutput(next);
    };
    setGoSource(null);
    setSteps(null);
    if (!edited && recorded && example.mode !== "norun") {
      setBusy(true);
      // A short pause, so a re-run visibly happens.
      await new Promise((r) => setTimeout(r, 180));
      if (stale()) return;
      setOutput(recording());
      setBusy(false);
      onOutput?.(recorded.output, false, program(files));
      return;
    }
    setBusy(true);
    onOutput?.(null, true, program(files));
    try {
      const checked = await check(program(files), names[0]);
      if (stale()) return;
      checked.diagnostics = place(checked.diagnostics, files);
      setDiagnostics(checked.diagnostics);
      const errors = checked.diagnostics.filter((d) => d.severity === "error");
      if (errors.length) {
        show({ kind: "error", text: "", diagnostics: checked.diagnostics });
        return;
      }
      if (example.mode === "norun") {
        show({
          kind: "note",
          text: "",
          diagnostics: checked.diagnostics,
          note:
            "It compiles. This example keeps running (a server, a window or a loop), so it " +
            `isn't run here: copy it into ${name} and run osl run ${name}.`,
        });
        return;
      }
      const controller = new AbortController();
      stopper.current = controller;
      const result = await runProgram(program(files), names[0], {
        stdin: example.stdin ?? "",
        signal: controller.signal,
        onStatus: (text) => !stale() && setStatus(text),
        onOutput: (text) => {
          show({ kind: "live", text, diagnostics: checked.diagnostics });
        },
      });
      if (result.error) show({ kind: "error", text: result.error });
      else {
        const note = result.stopped
          ? "Stopped."
          : result.timedOut
            ? "Stopped after 10 seconds."
            : result.truncated
              ? "Output was cut short."
              : undefined;
        const ds = result.diagnostics ? place(result.diagnostics, files) : checked.diagnostics;
        const exit = result.stopped || result.timedOut ? undefined : result.exit;
        const kind = result.diagnostics ? "error" : "live";
        show({ kind, text: result.output, exit, diagnostics: ds, note });
        if (!stale() && !result.stopped && !result.timedOut) {
          onOutput?.(result.output, true, program(files));
        }
      }
    } catch (error) {
      show({ kind: "error", text: String((error as Error).message ?? error) });
    } finally {
      if (!stale()) {
        setBusy(false);
        setStatus("");
        stopper.current = null;
      }
    }
  };

  // Steps are for the program as it was when they were asked for, so a change
  // while they're being worked out calls them off.
  const stepping = useRef(false);
  const edit = (next: string) => {
    setFiles((now) => ({ ...now, [active]: next }));
    if (!stepping.current) return;
    stepping.current = false;
    runId.current++;
    stopper.current?.abort();
    stopper.current = null;
    setStatus("");
    setBusy(false);
  };

  const step = async () => {
    if (busy) return;
    if (steps) return closeSteps();
    const id = ++runId.current;
    const stale = () => id !== runId.current;
    stepping.current = true;
    const open = (raw: string) => {
      const read = readSteps(raw);
      if (!read.steps.length) return cannot();
      setOutput(null);
      setGoSource(null);
      setEditing(false);
      setStepAt(0);
      setSteps(read);
    };
    const cannot = (note = "This program can't be stepped through.") =>
      setOutput({ kind: "note", text: "", note });
    setBusy(true);
    try {
      if (!edited && recorded?.steps) {
        const response = await fetch(`${import.meta.env.BASE_URL}steps/${example.id}.txt`);
        if (stale()) return;
        if (!response.ok) return cannot("The steps couldn't be loaded. Try again.");
        const raw = await response.text();
        return stale() ? undefined : open(raw);
      }
      setStatus("Compiling…");
      const whole = program(files);
      const checked = await check(whole, names[0]);
      if (stale()) return;
      const placed = place(checked.diagnostics, files);
      setDiagnostics(placed);
      if (placed.some((d) => d.severity === "error")) {
        return setOutput({ kind: "error", text: "", diagnostics: placed });
      }
      const parsed = await tree(whole, names[0]);
      if (stale()) return;
      const copy = parsed.tree && instrument(whole[names[0]], parsed.tree);
      if (!copy) return cannot();
      const controller = new AbortController();
      stopper.current = controller;
      const result = await runProgram({ ...whole, [names[0]]: copy.code }, names[0], {
        stdin: example.stdin ?? "",
        signal: controller.signal,
        maxOutput: MAX_STEPS_OUTPUT,
        onStatus: (text) => !stale() && setStatus(text),
      });
      if (stale()) return;
      // The copy failing where the program itself compiles is this page's
      // fault, so the reader isn't shown errors in code they didn't write.
      if (result.error || result.diagnostics) return cannot();
      if (result.stopped && !result.output) return;
      open(restoreLines(result.output, copy.lines));
    } catch (error) {
      if (!stale()) cannot(String((error as Error).message ?? error));
    } finally {
      if (!stale()) {
        stepping.current = false;
        setBusy(false);
        setStatus("");
        stopper.current = null;
      }
    }
  };

  const showGo = async (refresh = false) => {
    if (goSource !== null && !refresh) {
      setGoSource(null);
      return;
    }
    warmCompiler();
    setGoSource("// Compiling…");
    try {
      const result = await transpile(program(files), names[0]);
      const errors = result.diagnostics.filter((d) => d.severity === "error");
      setGoSource(errors.length ? `// The program doesn't compile yet:\n${errors.map((e) => `// ${e.line}: ${e.message}`).join("\n")}` : (result.go ?? result.error ?? ""));
    } catch (error) {
      setGoSource(`// ${(error as Error).message}`);
    }
  };

  const tidy = async () => {
    const result = await format(code);
    if (result.source !== undefined) edit(result.source.replace(/\n$/, ""));
  };

  const reset = () => {
    stepping.current = false;
    runId.current++;
    stopper.current?.abort();
    stopper.current = null;
    setStatus("");
    setBusy(false);
    setFiles(original);
    setOutput(atFirst());
    setDiagnostics(null);
    setGoSource(null);
    setSteps(null);
  };

  const mine = (diagnostics ?? []).filter((d) => (d.file ?? names[0]) === active);
  const counts = diagnostics ? { errors: diagnostics.filter((d) => d.severity === "error").length, warnings: diagnostics.filter((d) => d.severity !== "error").length } : null;
  const pick = (d: Diagnostic) => {
    if (d.file && names.includes(d.file)) setActive(d.file);
    setEditing(true);
    setFocusLine({ line: d.line, at: Date.now() });
  };

  const results = (
    <>
      {steps && <StepThrough run={steps} at={stepAt} onMove={setStepAt} onClose={closeSteps} />}
      {output && !steps && <OutputPanel output={output} onPick={pick} />}
      {!steps && preview}
      {beside && !output && !steps && !preview && goSource === null && (
        <p class="example__waiting">{busy ? "Running…" : "Press Run to see what it prints."}</p>
      )}
      {goSource !== null && (
        <div class="go-view">
          <div class="output__label">
            Generated Go <span class="output__hint">what osl compiles this to</span>
          </div>
          <pre class="hljs">
            <code dangerouslySetInnerHTML={{ __html: highlightHTML(goSource, "go") }} />
          </pre>
        </div>
      )}
    </>
  );
  const classes = [
    "example",
    editing && "is-editing",
    steps && "is-stepping",
    compact && "example--compact",
    beside && "example--beside",
  ];

  return (
    <figure class={classes.filter(Boolean).join(" ")} data-mode={example.mode}>
      {!beside && (names.length > 1 || example.title) && (
        <div class="example__bar">
          {names.length > 1 ? (
            <div class="tabs" role="tablist" aria-label="Files">
              {names.map((n) => (
                <button
                  key={n}
                  type="button"
                  role="tab"
                  aria-selected={n === active}
                  class={`tab${n === TRY && harness ? " tab--try" : ""}`}
                  onClick={() => setActive(n)}
                  title={
                    n === TRY && harness
                      ? "The code that tries the program out. It runs with it."
                      : undefined
                  }
                >
                  {n}
                </button>
              ))}
            </div>
          ) : (
            <span class="example__name">{example.title}</span>
          )}
        </div>
      )}
      {editing ? (
        <Editor value={code} onChange={edit} diagnostics={mine} onRun={run} onFormat={tidy} label={`${active === "main.osl" ? name : active}, editable`} focusLine={focusLine} autoFocus={!startEditing} />
      ) : (
        <pre
          ref={codeRef}
          class="example__code hljs"
          tabIndex={fragment ? undefined : 0}
          onClick={() => !steps && startEdit()}
          onKeyDown={(e) => {
            if (steps) return;
            if (e.key === "Enter" || (e.key.length === 1 && !e.metaKey && !e.ctrlKey)) startEdit();
          }}
          title={fragment || steps ? undefined : "Click to edit"}
        >
          {steps && stepPlace?.file === active && (
            <span class="example__marks" aria-hidden="true">
              <span class="example__mark example__mark--step" style={{ top: `${(stepPlace.line - 1) * 1.6}em` }} />
            </span>
          )}
          {added && added.size > 0 && !steps && (
            <span class="example__marks" aria-hidden="true">
              {[...added].map((line) => (
                <span key={line} class="example__mark" style={{ top: `${line * 1.6}em` }} />
              ))}
            </span>
          )}
          {html === null ? <code>{code}</code> : <code dangerouslySetInnerHTML={{ __html: html }} />}
        </pre>
      )}
      {editing && diagnostics && diagnostics.some((d) => d.severity === "error") && !output && <DiagnosticList diagnostics={diagnostics.filter((d) => d.severity === "error")} onPick={pick} />}
      {!fragment && (
        <div class="example__actions">
          <button type="button" class="btn btn--run" onClick={run} disabled={busy}>
            <Play aria-hidden="true" />
            {busy
              ? "Running…"
              : (runLabel ??
                (example.mode === "norun" ? "Check" : example.mode === "error" ? "Compile" : "Run"))}
          </button>
          {status && (
            <button
              type="button"
              class="btn btn--ghost"
              onClick={() => stopper.current?.abort()}
            >
              <Square aria-hidden="true" />
              Stop
            </button>
          )}
          {canStep && (
            <button
              type="button"
              class={`btn btn--ghost${steps ? " is-on" : ""}`}
              onClick={step}
              disabled={busy}
              aria-pressed={steps !== null}
              aria-label="Step through"
            >
              <Footprints aria-hidden="true" />
              <span>
                Step<span class="example__wide"> through</span>
              </span>
            </button>
          )}
          {!editing && (
            <button type="button" class="btn btn--ghost" onClick={startEdit}>
              <SquarePen aria-hidden="true" />
              Edit
            </button>
          )}
          <button
            type="button"
            class={`btn btn--ghost${goSource !== null ? " is-on" : ""}`}
            onClick={() => showGo()}
            aria-pressed={goSource !== null}
            title="The Go this compiles to"
          >
            <FileCode2 aria-hidden="true" />
            Go
          </button>
          <div class="example__tools">
            {status && status !== "Running…" ? (
              <span class="example__hint" role="status">
                {status}
              </span>
            ) : (
              editing &&
              counts && (
                <span class={`example__status${counts.errors ? " is-error" : ""}`} aria-live="polite">
                  {checking ? "Checking…" : verdict(counts)}
                </span>
              )
            )}
            {editing && (
              <button type="button" class="icon-btn" title="Format (Ctrl+Shift+F)" aria-label="Format" onClick={tidy}>
                <AlignLeft aria-hidden="true" />
              </button>
            )}
            {edited && (
              <button type="button" class="icon-btn" title="Reset to the original" aria-label="Reset" onClick={reset}>
                <RotateCcw aria-hidden="true" />
              </button>
            )}
            <a
              class="icon-btn"
              href={playgroundHref(program(files))}
              title="Open in the playground"
              aria-label="Open in the playground"
            >
              <ExternalLink aria-hidden="true" />
            </a>
            <CopyButton text={harness ? program(files)[names[0]] : code} />
          </div>
        </div>
      )}
      {fragment && (
        <div class="codeblock__copy">
          <CopyButton text={code} />
        </div>
      )}
      {beside ? <div class="example__beside">{results}</div> : results}
    </figure>
  );
}
