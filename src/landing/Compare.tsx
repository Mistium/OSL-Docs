/* The same small program in the reader's language and in OSL, with what each
   one did. */

import recordings from "virtual:landing-outputs";
import { highlightHTML } from "../lib/highlight";
import { playgroundHref } from "../lib/share";
import { COMPARISONS, type Comparison } from "./home";
import { useTabs } from "./useTabs";

const OSL_COLOUR = "var(--r-accent)";

function Side({
  name,
  colour,
  code,
  language,
  label,
  output,
}: {
  name: string;
  colour: string;
  code: string;
  language: string;
  label: string;
  output: string;
}) {
  return (
    <div class="side">
      <h4>
        <i class="dot" style={{ background: colour }} />
        {name}
      </h4>
      <pre class="side__code hljs" tabIndex={0} aria-label={`The program in ${name}`}>
        <code dangerouslySetInnerHTML={{ __html: highlightHTML(code, language) }} />
      </pre>
      <div class="output">
        <div class="output__label">{label}</div>
        <pre class="output__text">{output}</pre>
      </div>
    </div>
  );
}

/* What OSL did with its side: the compiler's complaint, or the output. */
function result(comparison: Comparison) {
  const recorded = recordings[comparison.osl.example.id];
  const problem = recorded?.diagnostics?.find((d) => d.severity === "error");
  return problem
    ? { label: "Before it runs", output: `Line ${problem.line}: ${problem.message}` }
    : { label: "Output", output: recorded?.output.trimEnd() ?? "" };
}

export function Compare() {
  const { at, tab, onKeyDown } = useTabs(COMPARISONS.length);
  const current = COMPARISONS[at];
  const crashes = /error|exception/i.test(current.output);

  return (
    <section aria-labelledby="compare-title">
      <h2 id="compare-title">Coming from another language?</h2>
      <p>
        Here's one thing OSL does differently from each of these.{" "}
        <a href="/learn/coming-from">The rest are in the course</a>.
      </p>
      <div
        class="compare__tabs"
        role="tablist"
        aria-labelledby="compare-title"
        onKeyDown={onKeyDown}
      >
        {COMPARISONS.map((c, n) => (
          <button key={c.id} {...tab(n)} id={`tab-${c.id}`} aria-controls="compare-panel">
            <i class="dot" style={{ background: c.colour }} />
            {c.language}
          </button>
        ))}
      </div>
      <div id="compare-panel" role="tabpanel" aria-labelledby={`tab-${current.id}`}>
        <h3>{current.title}</h3>
        <p>{current.text}</p>
        <div class="compare__sides">
          <Side
            name={current.language}
            colour={current.colour}
            code={current.code}
            language={current.id}
            label={crashes ? "When it runs" : "Output"}
            output={current.output}
          />
          <Side
            name="OSL"
            colour={OSL_COLOUR}
            code={current.osl.files["main.osl"]}
            language="osl"
            {...result(current)}
          />
        </div>
        <p class="home__small">
          {current.note && `${current.note} `}
          <a href={playgroundHref(current.osl.files)}>Open the OSL one in the playground</a>
        </p>
      </div>
    </section>
  );
}
