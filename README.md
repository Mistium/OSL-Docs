# osl-lang.org

The source of [osl-lang.org](https://osl-lang.org), the OSL documentation site:
an interactive course, code-along projects, a page for every standard package
and a reference for the language and its tools.

Pages are Markdown in `content/`. Every OSL example on them is compiled and run
by the real compiler at build time, and the site plays back what it printed.
Edited code is checked, built and run in the browser, with no server: the
compiler's front end built to WebAssembly turns it into Go, and Go's own
compiler and linker, built to WebAssembly too, build that into a program that
runs in a web worker.

## Working on it

Needs [bun](https://bun.sh), Go and git.

```bash
bun install
bun osl:assets      # build the compiler osl.json pins, osl.wasm.gz and the package API
bun examples        # compile and run new or changed examples, record their output
bun steps           # record the steps of examples for the step view
bun dev             # serves on port 5180
```

Before sending a change:

```bash
bun typecheck
bun test
bun examples:check  # fails if an example has no recording for the pinned OSL
bun run build       # static site in dist/, every route prerendered
```

The site is deployed to Cloudflare Pages with `wrangler pages deploy dist`,
run from the repository root so that `functions/` goes up with it.
The www redirect is a Worker of its own, deployed with
`bunx wrangler deploy -c www/wrangler.jsonc` when it changes.
`functions/install.sh.ts` serves `/install.sh` (the installer from the
compiler's repository); `bun dev` doesn't run it.

## Layout

| Path | What's there |
| --- | --- |
| `content/learn/` | The course, one lesson per page |
| `content/build/` | Code-along projects (`layout: project`, one step per `##`) |
| `content/packages/` | A page per `std:` package; the API tables come from `generated/api.json` |
| `content/reference/` | Language and tool reference, and the legacy OSL pages |
| `members/` | A short example for each member of a package, shown in its reference (see its README) |
| `src/` | The Preact app: pages, editor, quizzes, exercises, navigation |
| `src/landing/` | The home page; `home.ts` holds the programs it shows |
| `src/nav.ts` | Sidebar order and labels |
| `vite/` | Content loading, the `.md` copy of every page, `llms.txt` |
| `scripts/` | `osl-assets`, `examples`, `steps` and the prerender step |
| `tools/` | The wasm and API-dump commands, built inside the pinned compiler |
| `tests/` | `bun test`: the Markdown parser, the package reference, the explorers, share links, the router and the in-browser filesystem |
| `www/` | The Worker that sends www.osl-lang.org to osl-lang.org |
| `osl.json` | The OSL commit and version the site documents |

## Writing pages

A page is Markdown with frontmatter (`title`, `description`, and `layout` for
projects). Fenced `osl` blocks are examples:

- an `output` fence straight after one is what it must print;
- `osl norun` is compiled but not run (servers, windows, files);
- `osl error` must fail to compile, `osl fails` must exit with a failure;
- `osl fragment` is shown but not compiled;
- `osl varies` runs but its output isn't pinned (random numbers, time);
- `osl step` opens already in the step view.

The full list of flags is at the top of `src/lib/markdown.ts`. Quizzes and
exercises are `:::quiz` and `:::exercise` containers closed by a `:::` line;
see any lesson in `content/learn/` for the shape. After editing examples, run
`bun examples` and `bun steps`, and commit what they write to `generated/` with
the page. A package page's `glance` in its frontmatter is one line of it in use,
for the list of packages, and must appear in one of its examples.

Every page is also served as Markdown at its path plus `.md`, and the whole
site as `/llms.txt` and `/llms-full.txt`.

## Updating OSL

Point `osl.json` at the new commit and version, then:

```bash
bun osl:assets
bun examples --force
bun steps
```

## Running code in the browser

Run on an edited example or in the playground needs nothing but the browser.
`bun osl:assets` builds what it uses into `public/osl/`:

- `osl.wasm.gz`: the compiler's front end, gzipped because the raw wasm is over Cloudflare Pages' 25 MiB file limit. `oslBuild` gives the Go files a
  js/wasm build of the program compiles: the generated `main.go` and the
  runtime sources it asks for, picked by build constraints.
- `go/compile.wasm.gz` and `go/link.wasm.gz`: Go's compile and link commands
  built for js/wasm, and `go/pkg/`: Go's standard library and the modules
  OSL's packages use, built for js/wasm, with `go/packages.json` listing each
  package's dependencies and the ones that don't build for js/wasm. They're
  gzipped (the compiler is over Cloudflare Pages' 25 MiB file limit raw).

`public/osl/go-build.js` runs compile and link over an in-memory filesystem
(`memfs.js`) holding the program and the archives it needs, and
`public/osl/go-run.js` runs the result, one fresh worker per run, so Stop ends
it. The first run downloads about 13 MB of compiler plus the packages the
program uses, and the browser caches them. Programs that use a package that
doesn't build for js/wasm (raylib's C code, SQLite) can't build in the
browser, and say so; ones that need a network, a server or other processes
build, but can't do those things there.
