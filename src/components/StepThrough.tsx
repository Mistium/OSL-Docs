/* A run of a program, one line at a time: the variables it could see, the
   calls it was in the middle of and what it had printed. CodeExample marks the
   line itself. The steps come from lib/trace.ts. */

import { useEffect, useMemo, useState } from "preact/hooks";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-preact";
import { plainOutput } from "../lib/ansi";
import { parseValue, type Frame, type Steps, type Value } from "../lib/trace";
import { styled, unstyled } from "./OutputText";

/* More than this and a value stops being something to take in at a glance. */
const MOST_ITEMS = 24;
const PLAY_MS = 700;

function Shown({ value, nested = false }: { value: Value; nested?: boolean }) {
  if (value.kind === "array") {
    if (!value.items.length) return <span class="value value--empty">empty array</span>;
    return (
      <span class="value value--array">
        {value.items.slice(0, MOST_ITEMS).map((item, n) => (
          <span key={n} class="value__cell">
            <Shown value={item} nested />
            {!nested && <span class="value__index">{n + 1}</span>}
          </span>
        ))}
        {value.items.length > MOST_ITEMS && (
          <span class="value value--empty">and {value.items.length - MOST_ITEMS} more</span>
        )}
      </span>
    );
  }
  if (value.kind === "object") {
    if (!value.entries.length) return <span class="value value--empty">empty object</span>;
    return (
      <span class="value value--object">
        {value.entries.slice(0, MOST_ITEMS).map(([key, item]) => (
          <span key={key} class="value__entry">
            <span class="value__key">{key}</span>
            <Shown value={item} nested />
          </span>
        ))}
        {value.entries.length > MOST_ITEMS && (
          <span class="value value--empty">and {value.entries.length - MOST_ITEMS} more</span>
        )}
      </span>
    );
  }
  if (value.kind === "string") return <span class="value hljs-string">{JSON.stringify(plainOutput(value.text))}</span>;
  const kind = /^-?[\d.]/.test(value.text) ? "hljs-number" : "hljs-keyword";
  return <span class={`value ${kind}`}>{value.text}</span>;
}

function Variables({ frame, before }: { frame: Frame; before?: Frame }) {
  const old = new Map(before?.name === frame.name ? before.values : []);
  if (!frame.values.length) return <p class="steps-run__none">No variables yet.</p>;
  return (
    <dl class="steps-run__vars">
      {frame.values.map(([name, text]) => (
        <div key={name} class={`steps-run__var${old.get(name) === text ? "" : " is-new"}`}>
          <dt>{name}</dt>
          <dd>
            <Shown value={parseValue(text)} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

const ENDS = {
  done: "The program has finished.",
  cut: "That's as far as this recording goes.",
  stopped: "The program stopped here.",
};

export function StepThrough({
  run,
  at,
  onMove,
  onClose,
}: {
  run: Steps;
  at: number;
  onMove: (step: number) => void;
  onClose: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const last = run.steps.length - 1;
  const step = run.steps[at];
  const before = run.steps[at - 1];
  useEffect(() => {
    if (!playing) return;
    if (at >= last) return setPlaying(false);
    const timer = setTimeout(() => onMove(at + 1), PLAY_MS);
    return () => clearTimeout(timer);
  }, [playing, at, last]);
  const move = (to: number) => {
    setPlaying(false);
    onMove(Math.max(0, Math.min(last, to)));
  };
  // The innermost call is what's running, so it goes first.
  const frames = useMemo(() => step.frames.map((frame, n) => ({ frame, n })).reverse(), [step]);
  const fresh = run.output.slice(before?.printed ?? 0, step.printed);
  const earlier = run.output.slice(0, step.printed - fresh.length);
  const style = unstyled();

  return (
    <div class="steps-run">
      <div class="steps-run__bar">
        <button
          type="button"
          class="icon-btn"
          aria-label="Step back"
          title="Step back"
          disabled={at === 0}
          onClick={() => move(at - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          class="btn steps-run__next"
          aria-disabled={at === last}
          onClick={() => at < last && move(at + 1)}
        >
          Next line
          <ChevronRight aria-hidden="true" />
        </button>
        <button
          type="button"
          class="icon-btn"
          aria-label={playing ? "Pause" : "Play the steps"}
          title={playing ? "Pause" : "Play the steps"}
          onClick={() => {
            if (!playing && at === last) onMove(0);
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <input
          type="range"
          min={0}
          max={last}
          value={at}
          aria-label="Step"
          aria-valuetext={step.line ? `Step ${at + 1}, line ${step.line}` : "The end"}
          onInput={(e) => move(Number(e.currentTarget.value))}
        />
        <span class="steps-run__count">
          {at + 1} of {last + 1}
        </span>
        <button type="button" class="icon-btn" aria-label="Stop stepping" title="Stop stepping" onClick={onClose}>
          <X aria-hidden="true" />
        </button>
      </div>
      <div class="steps-run__panes">
        <div class="steps-run__state">
          <p class="steps-run__now" role="status">
            {step.line ? `Line ${step.line} is about to run.` : ENDS[run.end]}
          </p>
          {frames.map(({ frame, n }) => (
            <section key={n} class={n === step.frames.length - 1 ? "" : "is-paused"}>
              {step.frames.length > 1 && (
                <p class="steps-run__call">
                  {frame.name ? <code>{frame.name}</code> : "The program"}
                  {n < step.frames.length - 1 && ` is waiting on line ${frame.line}`}
                </p>
              )}
              <Variables frame={frame} before={before?.frames[n]} />
            </section>
          ))}
        </div>
        <div class="steps-run__printed">
          <div class="output__label">Printed so far</div>
          {step.printed ? (
            <pre class="output__text">
              {styled(earlier, style)}
              <span class="is-new">{styled(fresh, style)}</span>
            </pre>
          ) : (
            <p class="steps-run__none">Nothing yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
