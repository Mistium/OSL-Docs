/* Things to play with in the lessons, each showing one idea: where positions
   point, what each step of a chain does, what threads do to the time. Their
   answers come from lib/explore.ts. */

import { useMemo, useState } from "preact/hooks";
import type { FunctionComponent } from "preact";
import { highlightHTML } from "../lib/highlight";
import { CHAIN, between, indexCode, schedule, type Item } from "../lib/explore";

const COLOURS = ["#56c6e8", "#ffc35a", "#74d48f", "#ff8a80", "#8aa2ff", "#c299cf"];
const colour = (n: number) => COLOURS[n % COLOURS.length];

function Line({ code }: { code: string }) {
  return <code class="hljs" dangerouslySetInnerHTML={{ __html: highlightHTML(code, "osl") }} />;
}

/* ::positions name=planets items="Mercury, Venus" — click an item, or drag
   over a few, for the code that gets them. of=word shows a string. */
export const Positions: FunctionComponent<{ props: Record<string, string> }> = ({ props }) => {
  const text = props.text;
  const items = useMemo(() => (text ? [...text] : (props.items ?? "").split(/\s*,\s*/)), [props.items, text]);
  const name = props.name ?? "items";
  const [from, setFrom] = useState(2);
  const [to, setTo] = useState(2);
  const [dragging, setDragging] = useState(false);
  const [low, high] = [Math.min(from, to), Math.max(from, to)];
  const codes = indexCode(name, items.length, from, to);
  const got = between(items, from, to);
  const answer = text ? `"${got.join("")}"` : low === high ? `"${got[0]}"` : JSON.stringify(got);
  const only = (n: number) => {
    setFrom(n);
    setTo(n);
  };
  return (
    <div class="explore">
      <p class="explore__ask">Pick one, or drag across a few.</p>
      <div
        class="positions"
        role="group"
        aria-label={`Positions in ${name}`}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
        onPointerMove={(e) => {
          // Touch keeps sending its moves to the item it started on.
          if (!dragging) return;
          const over = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-at]");
          if (over) setTo(Number(over.dataset.at));
        }}
      >
        {items.map((item, n) => {
          const at = n + 1;
          return (
            <button
              key={n}
              type="button"
              class="positions__item"
              data-at={at}
              aria-pressed={at >= low && at <= high}
              aria-label={`${item}, position ${at}`}
              onPointerDown={() => {
                only(at);
                setDragging(true);
              }}
              onClick={(e) => {
                // A key press, as a pointer has done this already.
                if (e.detail === 0) only(at);
              }}
              onKeyDown={(e) => {
                const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                if (!step) return;
                e.preventDefault();
                const next = Math.max(1, Math.min(items.length, (e.shiftKey ? to : at) + step));
                if (e.shiftKey) return setTo(next);
                only(next);
                (e.currentTarget.parentElement?.children[next - 1] as HTMLElement).focus();
              }}
            >
              <span>{at}</span>
              <b>{item}</b>
              <span>{at - items.length - 1}</span>
            </button>
          );
        })}
      </div>
      <p class="explore__code" aria-live="polite">
        <Line code={codes[0]} /> <i>or</i> <Line code={codes[1]} /> <i>is</i> <Line code={answer} />
      </p>
    </div>
  );
};

const NUMBERS = [5, 3, 8, 1, 6];

/* ::chain — add steps to a chain and see the list each one leaves. */
export const Chain: FunctionComponent = () => {
  const [picked, setPicked] = useState<number[]>([0, 1]);
  const rows = useMemo(() => {
    let items: Item[] = NUMBERS.map((value, from) => ({ value, from }));
    const out = [{ code: "numbers", items }];
    for (const n of picked) out.push({ code: CHAIN[n].code, items: (items = CHAIN[n].run(items)) });
    return out;
  }, [picked]);
  return (
    <div class="explore">
      <p class="explore__ask">Add steps in any order. Each number keeps its colour, so you can follow it down.</p>
      <div class="chain__add">
        {CHAIN.map((step, n) => (
          <button key={n} type="button" onClick={() => setPicked([...picked, n].slice(-6))}>
            <Line code={step.code} />
          </button>
        ))}
      </div>
      <ol class="chain" aria-live="polite">
        {rows.map((row, n) => (
          <li key={n}>
            <Line code={row.code} />
            <span class="chain__items">
              {row.items.length === 0 && <i>nothing left</i>}
              {row.items.map((item) => (
                <b key={item.from} style={{ "--c": colour(item.from) }}>
                  {item.value}
                </b>
              ))}
            </span>
            {n > 0 && (
              <button
                type="button"
                class="link-btn"
                aria-label={`Take out ${row.code}`}
                onClick={() => setPicked(picked.filter((_, at) => at !== n - 1))}
              >
                Take out
              </button>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
};

const JOBS = ["tea", "toast", "egg"];
const LONGEST = 500;

/* ::threads — the same three jobs one after another and at once. */
export const Threads: FunctionComponent = () => {
  const [together, setTogether] = useState(true);
  const [lengths, setLengths] = useState([300, 200, 400]);
  const times = schedule(lengths, together);
  const total = Math.max(...times.map((t) => t.end));
  const scale = LONGEST * JOBS.length;
  const code = together
    ? [...JOBS.map((j, n) => `auto ${j} = make("${j}", ${lengths[n]})`), ...JOBS.map((j) => `log ${j}.wait()`)]
    : JOBS.map((j, n) => `log make("${j}", ${lengths[n]}).wait()`);
  return (
    <div class="explore">
      <p class="explore__ask">
        Drag a job longer or shorter, then compare{" "}
        <button type="button" class="link-btn" aria-pressed={together} onClick={() => setTogether(true)}>
          all at once
        </button>{" "}
        with{" "}
        <button type="button" class="link-btn" aria-pressed={!together} onClick={() => setTogether(false)}>
          one after another
        </button>
        .
      </p>
      <div class="threads">
        {JOBS.map((job, n) => (
          <label key={job} class="threads__job">
            <span>{job}</span>
            <span class="threads__track">
              <span
                class="threads__bar"
                style={{
                  "--c": colour(n),
                  left: `${(times[n].start / scale) * 100}%`,
                  width: `${(lengths[n] / scale) * 100}%`,
                }}
              />
            </span>
            <input
              type="range"
              min={50}
              max={LONGEST}
              step={50}
              value={lengths[n]}
              style={{ "--c": colour(n) }}
              aria-label={`${job}, milliseconds`}
              onInput={(e) => {
                const next = Number(e.currentTarget.value);
                setLengths(lengths.map((l, at) => (at === n ? next : l)));
              }}
            />
            <span class="threads__ms">{lengths[n]} ms</span>
          </label>
        ))}
      </div>
      <pre class="hljs">
        <Line code={code.join("\n")} />
      </pre>
      <p class="explore__code" aria-live="polite">
        Everything's ready after <strong>about {total} ms</strong>
        {together ? ", as long as the slowest one takes." : ", which is all three added up."}
      </p>
    </div>
  );
};
