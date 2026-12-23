import { expect, test } from "bun:test";
import { h } from "preact";
import render from "preact-render-to-string";
import { OutputText, styled, unstyled } from "../src/components/OutputText";
import { plainOutput } from "../src/lib/ansi";
import examples from "../generated/examples.json";

const html = (text: string) => render(OutputText({ text }));

test("the recorded tui example has styles and still matches its plain output", () => {
  const text = Object.values(examples).find((entry) => entry.output.includes("disk full"))!.output;
  expect(plainOutput(text)).toBe("error: disk full\norange  on blue \nrgb\nlink\n");
  const output = html(text);
  expect(output).toContain("color:rgb(255, 136, 0)");
  expect(output).toContain("background-color:");
  expect(output).toContain("font-weight:700");
  expect(output).toContain("text-decoration-line:underline");
  expect(output).not.toContain("\x1b");
});

test("indexed colours, selective resets and a full reset", () => {
  const output = html("\x1b[1;38;5;196;48;5;232mA\x1b[22;49mB\x1b[mC");
  expect(output).toContain('background-color:rgb(8, 8, 8);font-weight:700;">A');
  expect(output).toContain('<span style="color:rgb(255, 0, 0);">B</span>C');
  expect(html("plain")).toBe('<pre class="output__text">plain</pre>');
});

test("cursor controls, terminal titles and incomplete updates stay out of the text", () => {
  const text = "\x1b[2J\x1b[?25l\x1b]0;title\x07ok\x1b[38;2;10";
  expect(plainOutput(text)).toBe("ok");
  expect(html(text)).toBe(html("ok"));
  expect(html(text + ";20;30m!\n")).toContain("color:rgb(10, 20, 30)");
});

test("program output stays text even when coloured", () => {
  const output = html("\x1b[31m<img src=x>\x1b[0m");
  expect(output).toContain("&lt;img src=x");
  expect(output).not.toContain("<img");
  expect(html("\x1b[38;5;999mordinary")).toBe(html("ordinary"));
});

test("black text stays legible on the default panel and black on a chosen background", () => {
  expect(html("\x1b[30mtext")).toBe(html("\x1b[90mtext"));
  expect(html("\x1b[38;5;0mtext")).toBe(html("\x1b[90mtext"));
  expect(html("\x1b[30;47mtext")).toContain("color:#111116;background-color:#dcdce2;");
  // Some output is drawn in its page's own colour, which could match.
  expect(html("\x1b[44mtext")).toContain("color:#dcdce2;background-color:#547bd6;");
  expect(html("\x1b[40mtext")).toContain("background-color:#111116;");
});

test("a colour carries on from one piece of output to the next", () => {
  const style = unstyled();
  styled("\x1b[31mred\n", style);
  expect(render(h("pre", null, styled("still red", style)))).toContain("color:");
});
