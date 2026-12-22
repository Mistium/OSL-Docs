/* The top of the home page: one line of OSL, and the headline it printed.
   The lines to try were run when the site was built; anything typed is
   checked as it's typed, then built and run in the browser. */

import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { Play, Square } from "lucide-preact";
import index from "virtual:docs-index";
import recordings from "virtual:landing-outputs";
import { check, warmCompiler } from "../lib/compiler";
import { run as runProgram } from "../lib/runner";
import type { Diagnostic } from "../lib/types";
import { LINES } from "./home";

const HINT = "Change the line and press Run.";

/* A compiler message without its error kind. */
const complaint = (diagnostics: Diagnostic[] | undefined) =>
  diagnostics?.find((d) => d.severity === "error")?.message.replace(/^\w+Error: /, "");

const LINE_CODE = LINES.map((line) => line.files["main.osl"]);

function recorded(code: string): string | null {
  const line = LINES[LINE_CODE.indexOf(code)];
  const recording = line && recordings[line.example.id];
  if (!recording) return null;
  return complaint(recording.diagnostics) ?? recording.output.trimEnd();
}

/* A short answer is one line as wide as the page, so a longer one is smaller. */
function fit(text: string) {
  if (text.includes("\n")) return "lines";
  return text.length <= 26 ? "line" : "sentence";
}

export function Hero() {
  const [code, setCode] = useState(LINE_CODE[0]);
  const [printed, setPrinted] = useState(() => recorded(LINE_CODE[0]) ?? "Meet OSL");
  const [status, setStatus] = useState(HINT);
  const [running, setRunning] = useState(false);
  const headline = useRef<HTMLOutputElement>(null);
  const stopper = useRef<AbortController | null>(null);
  const turn = useRef(0);
  // The turn the last keystroke began. A run or a button starts another.
  const typed = useRef(0);

  // A new line, a new run or leaving the page ends the run before it.
  const interrupt = () => {
    stopper.current?.abort();
    stopper.current = null;
    setRunning(false);
    return ++turn.current;
  };
  useEffect(
    () => () => {
      turn.current++;
      stopper.current?.abort();
    },
    [],
  );

  // The number of letters is only a guess at the width, so trim what it missed.
  useLayoutEffect(() => {
    const el = headline.current;
    if (!el) return;
    el.style.fontSize = "";
    if (fit(printed) !== "line" || el.scrollWidth <= el.clientWidth) return;
    el.style.fontSize = `${Math.floor((el.clientWidth / el.scrollWidth) * 98)}%`;
  }, [printed]);

  // A mistake is pointed out soon after typing stops.
  useEffect(() => {
    const mine = typed.current;
    if (!mine || mine !== turn.current || !code.trim()) return;
    const timer = setTimeout(async () => {
      const result = await check({ "main.osl": code }, "main.osl").catch(() => null);
      if (!result || mine !== turn.current) return;
      setStatus(complaint(result.diagnostics) ?? HINT);
    }, 450);
    return () => clearTimeout(timer);
  }, [code]);

  const print = (text: string) => {
    setPrinted(text);
    setStatus(HINT);
  };

  const run = async (source: string) => {
    const mine = interrupt();
    if (!source.trim()) return setStatus('Write a line first. log "hi" will do.');
    const known = recorded(source);
    if (known !== null) return print(known);
    const controller = new AbortController();
    stopper.current = controller;
    setRunning(true);
    setStatus("Compiling…");
    try {
      const result = await runProgram({ "main.osl": source }, "main.osl", {
        signal: controller.signal,
        onStatus: (text) => mine === turn.current && setStatus(text),
      });
      if (mine !== turn.current) return;
      const problem = result.error ?? complaint(result.diagnostics);
      print(problem ?? (result.output.trimEnd() || "Nothing"));
      if (!problem && !result.output.trim()) setStatus("It ran, but it didn't print anything.");
    } catch (error) {
      if (mine === turn.current) print(String((error as Error).message ?? error));
    } finally {
      if (mine === turn.current) {
        stopper.current = null;
        setRunning(false);
      }
    }
  };

  return (
    <section class="hero" aria-label="Meet OSL">
      <div class="hero__inner">
        <form
          class="hero__line"
          onSubmit={(e) => {
            e.preventDefault();
            if (running) {
              interrupt();
              setStatus("Stopped.");
            } else void run(code);
          }}
        >
          <input
            value={code}
            aria-label="One line of OSL"
            aria-describedby="hero-status"
            spellcheck={false}
            autocomplete="off"
            autocapitalize="off"
            enterkeyhint="go"
            onFocus={warmCompiler}
            onInput={(e) => {
              typed.current = interrupt();
              setStatus(HINT);
              setCode(e.currentTarget.value);
            }}
          />
          <button type="submit" class="ink-btn">
            {running ? <Square size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
            {running ? "Stop" : "Run"}
          </button>
        </form>
        <p id="hero-status" class="hero__status" role="status">
          {status}
        </p>
        <h1
          class={`hero__printed hero__printed--${fit(printed)}`}
          style={{ "--letters": Math.max(8, printed.length) }}
        >
          <output ref={headline} aria-live="polite">{printed}</output>
        </h1>
        <div class="hero__words">
          <p>
            A small language that does a lot. Write one line or a whole web server, and either way
            you get a fast native program.
          </p>
          <div class="hero__actions">
            <a class="ink-btn ink-btn--lg" href="/learn">
              Start learning
            </a>
            <a class="light-btn light-btn--lg" href="/install">
              Install OSL {index.version}
            </a>
          </div>
        </div>
        <div class="hero__tries">
          <p id="hero-tries">Or run one of these</p>
          <ul aria-labelledby="hero-tries">
            {LINE_CODE.slice(1).map((line) => (
              <li key={line}>
                <button
                  type="button"
                  onClick={() => {
                    typed.current = 0;
                    setCode(line);
                    void run(line);
                  }}
                >
                  {line}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
