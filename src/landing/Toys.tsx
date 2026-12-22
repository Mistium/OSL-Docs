/* "What will you make?": five small programs to play with. The toys are
   drawn by this page, since a browser can't open a window or a port; each one
   does what the program behind it does, and the program is one click away. */

import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { highlightHTML } from "../lib/highlight";
import { playgroundHref } from "../lib/share";
import type { Sample } from "./samples";
import { TOYS } from "./home";

const INK = "#1b1120";
/* How long the game waits between frames, in milliseconds. */
const STEP = 1000 / 60;

function Toy({
  name,
  title,
  colour,
  sample,
  children,
}: {
  name: string;
  title: string;
  colour: string;
  sample: Sample;
  children: ComponentChildren;
}) {
  const [showing, setShowing] = useState(false);
  const code = sample.files["main.osl"];
  const lines = code.split("\n").length;
  return (
    <article class={`toy toy--${name}${showing ? " is-code" : ""}`} style={{ "--c": colour }}>
      <header class="toy__head">
        <h3>{title}</h3>
        <button type="button" aria-pressed={showing} onClick={() => setShowing(!showing)}>
          {showing ? "Back to the toy" : `See all ${lines} lines`}
        </button>
      </header>
      {showing ? (
        <div class="toy__code">
          <pre class="hljs" tabIndex={0} aria-label={`${title}, the program`}>
            <code dangerouslySetInnerHTML={{ __html: highlightHTML(code, "osl") }} />
          </pre>
          <a href={playgroundHref(sample.files)}>Open in the playground</a>
        </div>
      ) : (
        <div class="toy__play">{children}</div>
      )}
    </article>
  );
}

/* TOYS.game: the same numbers, in the same order, sixty times a second. */
function Ball() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const speed = useRef(0);
  const wake = useRef(() => {});

  useEffect(() => {
    const el = canvas.current;
    const paint = el?.getContext("2d");
    if (!el || !paint) return;
    let y = 60;
    let frame = 0;
    let last = 0;
    let visible = false;
    const draw = () => {
      paint.clearRect(0, 0, 640, 360);
      paint.fillStyle = INK;
      paint.beginPath();
      paint.arc(320, y, 40, 0, Math.PI * 2);
      paint.fill();
    };
    const step = () => {
      speed.current += 0.4;
      y += speed.current;
      if (y > 320) {
        y = 320;
        speed.current *= -0.8;
      }
    };
    const tick = (now: number) => {
      frame = 0;
      // Fixed steps, so a 144 Hz screen doesn't play a faster game.
      let due = Math.floor((now - last) / STEP);
      // Keep the part of a step left over, but don't replay a long pause.
      last = due > 5 ? now : last + due * STEP;
      due = Math.min(5, due);
      while (due-- > 0) step();
      draw();
      // The ball has come to rest: stop drawing until someone clicks.
      const resting = y === 320 && Math.abs(speed.current) < 0.5;
      if (visible && !resting) frame = requestAnimationFrame(tick);
    };
    wake.current = () => {
      if (frame || !visible) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) y = 320;
    draw();
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && y !== 320) wake.current();
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const kick = () => {
    speed.current = -9;
    wake.current();
  };
  return (
    <button
      type="button"
      class="ball"
      onPointerDown={kick}
      // A click with no pointer behind it came from the keyboard.
      onClick={(e) => e.detail === 0 && kick()}
    >
      <canvas ref={canvas} width={640} height={360} />
      <span>Click to keep it up</span>
    </button>
  );
}

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div class="counter">
      <output class="counter__count">{count}</output>
      <button type="button" class="ink-btn" onClick={() => setCount(count + 1)}>
        Add one
      </button>
    </div>
  );
}

function Server() {
  const [name, setName] = useState("ada");
  return (
    <div class="server">
      <label>
        <span>localhost:8080/hello/</span>
        <input
          value={name}
          size={8}
          maxLength={20}
          aria-label="Name in the address"
          spellcheck={false}
          autocomplete="off"
          autocapitalize="off"
          onInput={(e) => setName(e.currentTarget.value.replace(/[/?#\s]/g, ""))}
        />
      </label>
      <output>{name ? JSON.stringify({ greeting: `Hello, ${name}` }) : "404 page not found"}</output>
    </div>
  );
}

function Bot() {
  const [rolls, setRolls] = useState<number[]>([4]);
  return (
    <div class="bot">
      <div class="bot__chat" role="log">
        {rolls.map((roll, n) => (
          <div key={rolls.length - n} class="bot__pair">
            <p class="bot__me">!roll</p>
            <p class="bot__it">You rolled {roll}</p>
          </div>
        ))}
      </div>
      <button
        type="button"
        class="ink-btn"
        onClick={() => setRolls([1 + Math.floor(Math.random() * 6), ...rolls].slice(0, 2))}
      >
        Send !roll
      </button>
    </div>
  );
}

function Words() {
  const [text, setText] = useState("the cat saw the dog and the dog saw the cat");
  const counts = new Map<string, number>();
  for (const word of text.split(" ").filter(Boolean)) counts.set(word, (counts.get(word) ?? 0) + 1);
  const top = [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 4);
  return (
    <div class="words">
      <textarea
        value={text}
        rows={2}
        aria-label="Text to count"
        spellcheck={false}
        onInput={(e) => setText(e.currentTarget.value)}
      />
      <pre>{top.map(([word, n]) => `${word.padEnd(5)}${"#".repeat(n)}`).join("\n")}</pre>
    </div>
  );
}

export function Toys() {
  return (
    <section class="toys" aria-labelledby="toys-title">
      <div class="home-heading">
        <h2 id="toys-title" class="home-title">
          What will you make?
        </h2>
        <p>
          Have a play. This page draws the toys, and behind each one is the whole OSL program it
          copies.
        </p>
      </div>
      <div class="toys__grid">
        <Toy name="game" title="A game" colour="#ffc35a" sample={TOYS.game}>
          <Ball />
        </Toy>
        <Toy name="counter" title="A desktop app" colour="#74d48f" sample={TOYS.counter}>
          <Counter />
        </Toy>
        <Toy name="bot" title="A chat bot" colour="#ff8a80" sample={TOYS.bot}>
          <Bot />
        </Toy>
        <Toy name="server" title="A web server" colour="#56c6e8" sample={TOYS.server}>
          <Server />
        </Toy>
        <Toy name="words" title="A command-line tool" colour="#8aa2ff" sample={TOYS.words}>
          <Words />
        </Toy>
      </div>
    </section>
  );
}
