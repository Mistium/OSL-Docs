/* The editor at the top of the home page: a folder of small programs, the one
   that's open, and what it printed. Each file is an ordinary example from the
   docs, so it runs, steps through and edits the same way. They all stay on
   the page, so going to another file and back keeps what the reader wrote. */

import recordings from "virtual:landing-outputs";
import { CodeExample } from "../components/CodeExample";
import { PROGRAMS, type Program } from "./home";
import { useTabs } from "./useTabs";
import bounce from "./windows/bounce.png";
import counter from "./windows/counter.png";

/* Captured from the programs themselves, running. */
const WINDOWS = {
  counter: {
    src: counter,
    width: 320,
    height: 240,
    alt: "A small dark window with the number 3 and a button that says Add one.",
  },
  bounce: {
    src: bounce,
    width: 800,
    height: 450,
    alt: "A dark window with a lilac ball on its way across.",
  },
};

/* What a program that keeps running does on the reader's own computer. */
function Preview({ program }: { program: Program }) {
  return (
    <div class="output">
      <div class="output__label">On your computer</div>
      <pre class="output__text">
        {`$ osl run ${program.file}`}
        {program.text && `\n\n${program.text}`}
      </pre>
      {program.window && <img class="programs__window" {...WINDOWS[program.window]} />}
    </div>
  );
}

/* Where home.css has the files down the side. */
const FILES_IN_COLUMN = "(min-width: 1081px)";

export function Programs() {
  const { at, tab, orientation, onKeyDown } = useTabs(PROGRAMS.length, FILES_IN_COLUMN);
  return (
    <div class="programs">
      <div
        class="programs__files"
        role="tablist"
        aria-label="Programs"
        aria-orientation={orientation}
        onKeyDown={onKeyDown}
      >
        {PROGRAMS.map(({ file }, n) => (
          <button key={file} {...tab(n)} id={`file-${n}`} aria-controls={`program-${n}`}>
            {file}
          </button>
        ))}
      </div>
      {PROGRAMS.map((program, n) => (
        <div
          key={program.file}
          id={`program-${n}`}
          role="tabpanel"
          aria-labelledby={`file-${n}`}
          hidden={n !== at}
        >
          <CodeExample
            example={program.sample.example}
            recorded={recordings[program.sample.example.id]}
            name={program.file}
            beside
            showOutput
            preview={program.text || program.window ? <Preview program={program} /> : undefined}
          />
        </div>
      ))}
    </div>
  );
}
