/* "What do you write now?": the same small program in the reader's language
   and in OSL, with what each one printed. */

import { useRef, useState } from "preact/hooks";
import recordings from "virtual:landing-outputs";
import { highlightHTML } from "../lib/highlight";
import { playgroundHref } from "../lib/share";
import { COMPARISONS, type Comparison } from "./home";

/* What OSL did with its side: the compiler's complaint, or the output. */
function Verdict({ comparison }: { comparison: Comparison }) {
  const recorded = recordings[comparison.osl.example.id];
  const problem = recorded?.diagnostics?.find((d) => d.severity === "error");
  if (problem) {
    return (
      <>
        <p class="side__label">Before it runs</p>
        <pre class="side__output">{`Line ${problem.line}: ${problem.message}`}</pre>
      </>
    );
  }
  return (
    <>
      <p class="side__label">Prints</p>
      <pre class="side__output">{recorded?.output.trimEnd()}</pre>
    </>
  );
}

export function Compare() {
  const [at, setAt] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = COMPARISONS[at];
  const code = current.osl.files["main.osl"];

  const pick = (n: number) => {
    const next = (n + COMPARISONS.length) % COMPARISONS.length;
    setAt(next);
    tabs.current[next]?.focus();
  };

  return (
    <section class="compare" aria-labelledby="compare-title" style={{ "--c": current.colour }}>
      <h2 id="compare-title" class="home-title">
        What do you write now?
      </h2>
      <div
        class="compare__tabs"
        role="tablist"
        aria-labelledby="compare-title"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") pick(at + 1);
          else if (e.key === "ArrowLeft") pick(at - 1);
          else if (e.key === "Home") pick(0);
          else if (e.key === "End") pick(COMPARISONS.length - 1);
          else return;
          e.preventDefault();
        }}
      >
        {COMPARISONS.map((c, n) => (
          <button
            key={c.id}
            ref={(el) => {
              tabs.current[n] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${c.id}`}
            aria-selected={n === at}
            aria-controls="compare-panel"
            tabIndex={n === at ? 0 : -1}
            style={{ "--c": c.colour }}
            onClick={() => setAt(n)}
          >
            {c.language}
          </button>
        ))}
      </div>
      <div
        id="compare-panel"
        class="compare__panel"
        role="tabpanel"
        aria-labelledby={`tab-${current.id}`}
        tabIndex={0}
      >
        <div class="compare__words">
          <h3>{current.title}</h3>
          <p>{current.text}</p>
        </div>
        <div class="side">
          <h4>{current.language}</h4>
          <pre class="side__code">
            <code>{current.code}</code>
          </pre>
          <p class="side__label">Prints</p>
          <pre class="side__output">{current.output}</pre>
          {current.note && <p class="side__note">{current.note}</p>}
        </div>
        <div class="side side--osl">
          <h4>OSL</h4>
          <pre class="side__code hljs">
            <code dangerouslySetInnerHTML={{ __html: highlightHTML(code, "osl") }} />
          </pre>
          <Verdict comparison={current} />
          <a class="side__try" href={playgroundHref(current.osl.files)}>
            Open in the playground
          </a>
        </div>
      </div>
    </section>
  );
}
