/* The brackets in the hero. They hold one line of OSL, and say what it
   prints. The lines on the buttons were run when the site was built; anything
   typed is checked as it's typed, then built and run in the browser. */

import { useEffect, useRef, useState } from "preact/hooks";
import { Play, Square } from "lucide-preact";
import recordings from "virtual:landing-outputs";
import { check, warmCompiler } from "../lib/compiler";
import { run as runProgram } from "../lib/runner";
import type { Diagnostic } from "../lib/types";
import { Bracket, Face, type Mood } from "./Face";
import { LINES } from "./home";

type Speech = { text: string; mood: Mood };

/* A compiler message without its error kind, as something to say. */
const complaint = (diagnostics: Diagnostic[] | undefined) =>
  diagnostics?.find((d) => d.severity === "error")?.message.replace(/^\w+Error: /, "");

const codeOf = (n: number) => LINES[n].sample.files["main.osl"];

function rehearsed(code: string): Speech | null {
  const line = LINES.find((l) => l.sample.files["main.osl"] === code);
  const recorded = line && recordings[line.sample.example.id];
  if (!recorded) return null;
  const problem = complaint(recorded.diagnostics);
  if (problem) return { text: problem, mood: "worried" };
  return { text: recorded.output.trimEnd(), mood: "happy" };
}

export function Talker() {
  const [code, setCode] = useState(codeOf(0));
  const [speech, setSpeech] = useState<Speech>(() => ({
    text: rehearsed(codeOf(0))?.text ?? "Hello, world",
    mood: "smile",
  }));
  const [running, setRunning] = useState(false);
  // Counts what's been said, so saying the same thing twice still pops.
  const [said, setSaid] = useState(0);
  const stopper = useRef<AbortController | null>(null);
  const turn = useRef(0);
  // The turn the last keystroke began. A run or a button starts another.
  const typed = useRef(0);

  const say = (next: Speech) => {
    setSpeech(next);
    setSaid((n) => n + 1);
  };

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

  // A mistake shows on the face, and in the bubble, soon after typing stops.
  useEffect(() => {
    const mine = typed.current;
    if (!mine || mine !== turn.current || !code.trim()) return;
    const timer = setTimeout(async () => {
      const result = await check({ "main.osl": code }, "main.osl").catch(() => null);
      if (!result || mine !== turn.current) return;
      const problem = complaint(result.diagnostics);
      setSpeech(
        problem
          ? { text: problem, mood: "worried" }
          : { text: "That works. Press Run and I'll say it.", mood: "smile" },
      );
    }, 450);
    return () => clearTimeout(timer);
  }, [code]);

  const run = async (source: string) => {
    const mine = interrupt();
    if (!source.trim()) {
      return say({ text: "Give me something to say. log \"hi\" will do.", mood: "smile" });
    }
    const known = rehearsed(source);
    if (known) return say(known);
    const controller = new AbortController();
    stopper.current = controller;
    setRunning(true);
    say({ text: "Compiling…", mood: "busy" });
    try {
      const result = await runProgram({ "main.osl": source }, "main.osl", {
        signal: controller.signal,
        onStatus: (text) => mine === turn.current && setSpeech({ text, mood: "busy" }),
      });
      if (mine !== turn.current) return;
      const problem = result.error ?? complaint(result.diagnostics);
      if (problem) say({ text: problem, mood: "worried" });
      else {
        const text = result.output.trimEnd() || "That printed nothing.";
        say({ text, mood: result.exit === 0 ? "happy" : "worried" });
      }
    } catch (error) {
      if (mine !== turn.current) return;
      say({ text: String((error as Error).message ?? error), mood: "worried" });
    } finally {
      if (mine === turn.current) {
        stopper.current = null;
        setRunning(false);
      }
    }
  };

  const stop = () => {
    interrupt();
    say({ text: "Stopped.", mood: "smile" });
  };

  return (
    <div class="talker">
      <div class={`talker__body talker__body--${speech.mood}`}>
        <Bracket side="left" />
        <div class="talker__inside">
          <div class="talker__head">
            <Face mood={speech.mood} />
            {/* The output stays put so screen readers hear it change. */}
            <output class="talker__says" aria-live="polite">
              <span key={said} class="talker__speech">
                {speech.text}
              </span>
            </output>
          </div>
          <form
            class="talker__line"
            onSubmit={(e) => {
              e.preventDefault();
              if (running) stop();
              else void run(code);
            }}
          >
            <input
              value={code}
              aria-label="One line of OSL"
              spellcheck={false}
              autocomplete="off"
              autocapitalize="off"
              enterkeyhint="go"
              onFocus={warmCompiler}
              onInput={(e) => {
                typed.current = interrupt();
                setCode(e.currentTarget.value);
              }}
            />
            <button type="submit" class="ink-btn">
              {running ? <Square aria-hidden="true" /> : <Play aria-hidden="true" />}
              {running ? "Stop" : "Run"}
            </button>
          </form>
        </div>
        <Bracket side="right" />
      </div>
      <div class="talker__tries">
        {LINES.map((line, n) => (
          <button
            key={line.label}
            type="button"
            aria-pressed={code === codeOf(n)}
            onClick={() => {
              typed.current = 0;
              setCode(codeOf(n));
              void run(codeOf(n));
            }}
          >
            {line.label}
          </button>
        ))}
      </div>
    </div>
  );
}
