/* The docs' build plugin.

   - content/<slug>.md?page imports as the parsed page, with the recorded
     output of each of its examples (generated/examples.json) and, for a
     package page, that package's API (generated/api.json).
   - virtual:docs-index is every page's title, description and headings, for
     navigation.
   - /steps/<id>.txt is an example's recorded steps (generated/steps.json),
     fetched when someone steps through it.
   - /search.json is the full-text search index, fetched when someone opens
     search.
   - <page>.md is the page as plain Markdown, for language models and anyone
     who'd rather read the source, and /llms.txt lists them all. */

import { readFileSync } from "node:fs";
import { relative } from "node:path";
import type { Plugin, ViteDevServer } from "vite";
import { examplesOf, parsePage, plain, textOf, type Block } from "../src/lib/markdown.ts";
import type { Recorded } from "../src/lib/types.ts";
import { HOME } from "../src/landing/home.ts";
import {
  API,
  CONTENT,
  EXAMPLES,
  STEPS,
  contentFiles,
  loadAPI,
  loadSteps,
  readJSON,
  slugOf,
} from "./content.ts";
import { markdownFiles } from "./llm.ts";
import { MEMBERS, memberExamples } from "./members.ts";

export { contentFiles, slugOf };

function headings(blocks: Block[]) {
  return blocks.filter((b): b is Extract<Block, { type: "heading" }> => b.type === "heading" && b.level === 2).map((b) => ({ id: b.id, text: plain(b.text) }));
}

export function pageModule(file: string) {
  const page = parsePage(readFileSync(file, "utf8"));
  const recorded = readJSON<Record<string, Recorded>>(EXAMPLES, {});
  const outputs: Record<string, Recorded> = {};
  const steps = loadSteps();
  for (const { id, step } of examplesOf(page.blocks)) {
    if (!recorded[id]) continue;
    const trace = steps[id];
    outputs[id] = { ...recorded[id], ...(trace ? { steps: true, ...(step ? { trace } : {}) } : {}) };
  }
  const api = page.meta.package ? loadAPI().packages.find((p) => p.import === `std:${page.meta.package}`) ?? null : null;
  const members = api ? memberExamples(api, page.blocks, recorded) : undefined;
  return { slug: slugOf(file), ...page, outputs, api, members };
}

function index() {
  const pages: Record<string, { title: string; description: string; headings: { id: string; text: string }[]; meta: Record<string, string>; file: string }> = {};
  for (const file of contentFiles()) {
    const page = parsePage(readFileSync(file, "utf8"));
    pages[slugOf(file)] = { title: page.title, description: page.description, headings: headings(page.blocks), meta: page.meta, file: relative(CONTENT, file) };
  }
  const api = loadAPI();
  return { pages, version: api.version, packages: api.packages.map((p) => ({ name: p.name, import: p.import, description: p.description })) };
}

export function searchIndex() {
  const entries: { slug: string; title: string; heading?: string; anchor?: string; text: string; member?: boolean }[] = [];
  for (const file of contentFiles()) {
    const page = parsePage(readFileSync(file, "utf8"));
    const slug = slugOf(file);
    // One entry per h2 section, so results can jump to the right place.
    let current: { heading?: string; anchor?: string; blocks: Block[] } = { blocks: [] };
    const flush = () => {
      const text = textOf(current.blocks);
      if (text || current.heading) entries.push({ slug, title: plain(page.title), ...(current.heading ? { heading: current.heading, anchor: current.anchor } : {}), text: text.slice(0, 1200) });
    };
    for (const b of page.blocks) {
      if (b.type === "heading" && b.level === 2) {
        flush();
        current = { heading: plain(b.text), anchor: b.id, blocks: [] };
      } else current.blocks.push(b);
    }
    flush();
    if (page.meta.package) {
      const api = loadAPI().packages.find((p) => p.import === `std:${page.meta.package}`);
      if (api) {
        const member = (heading: string, anchor: string, doc = "") =>
          entries.push({ slug, title: plain(page.title), heading, anchor, text: doc.slice(0, 300), member: true });
        for (const fn of api.functions) member(`${api.name}.${fn.name}`, `fn-${fn.name}`, fn.doc);
        for (const type of api.types) {
          const id = type.name.replace(/\W/g, "-");
          for (const m of type.methods) member(`${type.name}.${m.name}`, `${id}-${m.name}`, m.doc);
        }
      }
    }
  }
  return entries;
}

export function docs(): Plugin {
  const INDEX = "virtual:docs-index";
  const LANDING = "virtual:landing-outputs";
  let server: ViteDevServer | undefined;
  return {
    name: "osl-docs",
    enforce: "pre",
    configureServer(dev) {
      server = dev;
      dev.watcher.add([CONTENT, MEMBERS, EXAMPLES, API, STEPS]);
      dev.middlewares.use("/steps/", (req, res, next) => {
        const steps = loadSteps()[(req.url ?? "").replace(/^\/|\.txt.*$/g, "")];
        if (!steps) return next();
        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.end(steps);
      });
      dev.middlewares.use("/search.json", (_req, res) => {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify(searchIndex()));
      });
      dev.middlewares.use((req, res, next) => {
        let path: string;
        try {
          path = decodeURIComponent((req.url ?? "").split(/[?#]/)[0]).replace(/^\/+/, "");
        } catch {
          return next();
        }
        if (!/\.(md|txt)$/.test(path) || path === "robots.txt") return next();
        const file = markdownFiles().get(path);
        if (file === undefined) return next();
        res.setHeader("Content-Type", `${path.endsWith(".md") ? "text/markdown" : "text/plain"}; charset=utf-8`);
        res.end(file);
      });
    },
    resolveId(id) {
      if (id === INDEX) return "\0" + INDEX;
      if (id === LANDING) return "\0" + LANDING;
    },
    load(id) {
      if (id === "\0" + INDEX) {
        for (const file of contentFiles()) this.addWatchFile(file);
        return `export default ${JSON.stringify(index())}`;
      }
      if (id === "\0" + LANDING) {
        this.addWatchFile(EXAMPLES);
        this.addWatchFile(STEPS);
        const recorded = readJSON<Record<string, Recorded>>(EXAMPLES, {});
        const outputs: Record<string, Recorded> = {};
        const steps = loadSteps();
        for (const { example } of HOME) {
          const { id } = example;
          if (recorded[id]) outputs[id] = { ...recorded[id], ...(steps[id] ? { steps: true } : {}) };
        }
        return `export default ${JSON.stringify(outputs)}`;
      }
      const [path, query] = id.split("?");
      if (query === "page" && path.endsWith(".md")) {
        this.addWatchFile(path);
        this.addWatchFile(EXAMPLES);
        this.addWatchFile(STEPS);
        return `export default ${JSON.stringify(pageModule(path))}`;
      }
    },
    handleHotUpdate(ctx) {
      if (!server) return;
      if (ctx.file.startsWith(CONTENT) || ctx.file.startsWith(MEMBERS) || ctx.file === EXAMPLES || ctx.file === API || ctx.file === STEPS) {
        for (const id of ["\0" + INDEX, "\0" + LANDING]) {
          const mod = server.moduleGraph.getModuleById(id);
          if (mod) server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: "full-reload" });
        return [];
      }
    },
    generateBundle() {
      if (this.environment?.name === "ssr") return;
      this.emitFile({ type: "asset", fileName: "search.json", source: JSON.stringify(searchIndex()) });
      for (const [id, source] of Object.entries(loadSteps())) {
        if (source) this.emitFile({ type: "asset", fileName: `steps/${id}.txt`, source });
      }
      for (const [fileName, source] of markdownFiles()) this.emitFile({ type: "asset", fileName, source });
    },
  };
}
