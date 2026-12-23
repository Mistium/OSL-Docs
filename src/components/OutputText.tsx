/** @jsxImportSource preact */
import type { ComponentChildren, JSX } from "preact";
import { controls } from "../lib/ansi";

// The first sixteen colours are terminal theme colours. The rest of the
// 256-colour palette is a 6 × 6 × 6 cube followed by 24 shades of grey.
const palette = [
  "#111116", "#ff727c", "#7ee2a8", "#f5c46b", "#547bd6", "#d793e8", "#68d6df", "#dcdce2",
  "#858591", "#ff9ca3", "#a5f5bf", "#ffe49e", "#91baff", "#efb5ff", "#9bf6ff", "#ffffff",
];

function indexed(n: number) {
  if (n < 16) return palette[n];
  if (n >= 232) {
    const v = 8 + (n - 232) * 10;
    return `rgb(${v}, ${v}, ${v})`;
  }
  const channel = (i: number) => [0, 95, 135, 175, 215, 255][Math.floor(i) % 6];
  const i = n - 16;
  return `rgb(${channel(i / 36)}, ${channel(i / 6)}, ${channel(i)})`;
}

type Style = { fg?: string; bg?: string; effects: Set<number> };
export const unstyled = (): Style => ({ effects: new Set() });

function apply(style: Style, params: string) {
  const codes = params.split(";").map(Number);
  for (let i = 0; i < codes.length; i++) {
    const code = codes[i];
    if (code === 0) {
      style.effects.clear();
      style.fg = style.bg = undefined;
    } else if (code <= 9) style.effects.add(code);
    else if (code === 22) {
      style.effects.delete(1);
      style.effects.delete(2);
    } else if (code >= 23 && code <= 29) {
      style.effects.delete(code - 20);
      if (code === 25) style.effects.delete(6);
    } else if (code === 39) style.fg = undefined;
    else if (code === 49) style.bg = undefined;
    else if (code >= 30 && code <= 37) style.fg = palette[code - 30];
    else if (code >= 40 && code <= 47) style.bg = palette[code - 40];
    else if (code >= 90 && code <= 97) style.fg = palette[code - 90 + 8];
    else if (code >= 100 && code <= 107) style.bg = palette[code - 100 + 8];
    else if (code === 38 || code === 48) {
      const mode = codes[++i];
      const count = mode === 2 ? 3 : mode === 5 ? 1 : 0;
      if (!count) return;
      const values = codes.slice(i + 1, i + 1 + count);
      i += count;
      if (values.length !== count || values.some((v) => v > 255)) continue;
      style[code === 38 ? "fg" : "bg"] = mode === 2 ? "rgb(" + values.join(", ") + ")" : indexed(values[0]);
    }
  }
}

function run(text: string, { fg, bg, effects }: Style) {
  if (!fg && !bg && !effects.size) return text;
  if (effects.has(7)) [fg, bg] = [bg ?? "var(--shade-2)", fg ?? "#dcdce2"];
  if (bg) fg ??= "#dcdce2";
  // Use bright black for black text on the panel's own dark background.
  if (!bg && fg === palette[0]) fg = palette[8];
  const css: JSX.CSSProperties = { color: fg, backgroundColor: bg };
  if (effects.has(1)) css.fontWeight = 700;
  if (effects.has(2)) css.opacity = 0.65;
  if (effects.has(3)) css.fontStyle = "italic";
  const lines = [];
  if (effects.has(4)) lines.push("underline");
  if (effects.has(9)) lines.push("line-through");
  if (lines.length) css.textDecorationLine = lines.join(" ");
  if (effects.has(8)) css.visibility = "hidden";
  return <span style={css} class={effects.has(5) || effects.has(6) ? "output__blink" : undefined}>{text}</span>;
}

/* Only SGR changes the appearance of output. Ignore cursor and other
   terminal controls, and always give program text to Preact as text. Output shown in
   pieces passes one style along, so a colour carries on into the next. */
export function styled(text: string, style = unstyled()): ComponentChildren[] {
  const parts: ComponentChildren[] = [];
  let at = 0;
  for (const match of text.matchAll(controls)) {
    if (match.index > at) parts.push(run(text.slice(at, match.index), style));
    const sgr = /^(?:\x1b\[|\x9b)([0-9;]*)m$/.exec(match[0]);
    if (sgr) apply(style, sgr[1]);
    at = match.index + match[0].length;
  }
  if (at < text.length) parts.push(run(text.slice(at), style));
  return parts;
}

export function OutputText({ text }: { text: string }) {
  return <pre class="output__text">{styled(text)}</pre>;
}
