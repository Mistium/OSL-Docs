/* Running the pinned compiler, for the scripts that record what the docs'
   examples do: the native one for building programs, and the browser's for
   the diagnostics and syntax trees the site itself works from. */

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { plainOutput } from "../src/lib/ansi.ts";

export const root = resolve(import.meta.dir, "..");
export const pin = JSON.parse(readFileSync(join(root, "osl.json"), "utf8")) as { version: string };
export const OSL = join(root, ".osl/bin/osl");

/* What a program printed, without the folder it ran in. */
export const cleanPaths = (text: string, dir: string) =>
  text.split(`${dir}/`).join("").split(dir).join(".");
/* The same without colours, for what the compiler says. */
export const strip = (text: string, dir: string) => plainOutput(cleanPaths(text, dir));

type Browser = Record<"oslCheck" | "oslTree", (request: string) => string>;

export async function loadCompiler(): Promise<Browser> {
  if (!existsSync(OSL)) throw new Error("No compiler at .osl/bin/osl: run bun osl:assets first.");
  const g = globalThis as any;
  const savedFs = g.fs;
  await import(join(root, "public/osl/wasm_exec.js"));
  const go = new g.Go();
  const wasm = await WebAssembly.instantiate(
    Bun.gunzipSync(readFileSync(join(root, "public/osl/osl.wasm.gz"))),
    go.importObject,
  );
  void go.run(wasm.instance);
  while (!g.oslReady) await new Promise((r) => setTimeout(r, 10));
  g.fs = savedFs;
  return g;
}

export async function exec(
  cmd: string[],
  cwd: string,
  timeoutMs: number,
  stdin = "",
): Promise<{ out: string; code: number; timedOut: boolean }> {
  const proc = Bun.spawn(["sh", "-c", 'exec "$@" 2>&1', "sh", ...cmd], {
    cwd,
    stdin: new TextEncoder().encode(stdin),
    stdout: "pipe",
    // Examples run headless: SDL draws into memory and audio goes nowhere,
    // as the compiler's own test harness does, so a machine without a
    // display or sound card records the same output.
    env: {
      ...process.env,
      // Examples keep their colours, which the site draws. The compiler's
      // messages are plain.
      NO_COLOR: cmd[0] === OSL ? "1" : undefined,
      OSL_NO_PROGRESS: "1",
      TERM: "xterm-256color",
      SDL_VIDEODRIVER: "offscreen",
      SDL_AUDIODRIVER: "dummy",
    },
  });
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    proc.kill(9);
  }, timeoutMs);
  const out = await new Response(proc.stdout).text();
  const code = await proc.exited;
  clearTimeout(timer);
  return { out, code, timedOut };
}
