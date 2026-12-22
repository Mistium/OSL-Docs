---
description: Compile OSL programs, or turn them into Go, from inside an OSL program.
package: osl
---

# osl

`std:osl` runs the OSL compiler from your own program. Use it in build scripts and release tools, or in anything that takes OSL code and needs to make a program out of it.

It calls the compiler that built your program, so that compiler has to be on the machine where your program runs. In the playground there isn't one, so you'll need your own machine to try these.

## Which compiler?

`osl.version()` asks the compiler for its version. It gives a [result](result.md), with an error if the compiler isn't there:

```osl norun
import "std:osl"

switch osl.version() (
  case ok(version)
    log "built with OSL " ++ version
  case err(e)
    log "no compiler here: " ++ e.message
)
```

## Build a program

`osl.compile(path, output)` builds the program at `path` into an executable at `output`. The path can be a file or a project's folder. When the program has a mistake in it, the error's message is what the compiler printed:

```osl norun
import "std:osl"
import "std:process"

osl.compile("src/main.osl", "bin/app") catch (e) (
  log e.message
  process.exit(1)
)
log "bin/app is ready"
```

A third argument takes options:

| Option | Same as |
| --- | --- |
| `noCache: true` | `osl compile --no-cache`, to rebuild everything |
| `optimise: true` | `osl compile --optimise`, to profile the program and build it again |

:::quiz
`osl.compile("missing.osl", "app")` runs, but there's no file called `missing.osl`. What do you get?

- [x] An error result whose `kind` is `NotFoundError`.
- [ ] The program stops with a crash you can't catch.
- [ ] An empty executable.

It fails with `NotFoundError` when the source or the compiler is missing, and `RuntimeError` when the program doesn't compile.
:::

## See the Go

`osl.transpile(path)` gives the Go that a program compiles to, as a string. This counts its lines:

```osl norun
import "std:osl"

string go = osl.transpile("main.osl").unwrap()
log go.split("\n").len "lines of Go"
```

From a terminal, [`osl transpile`](../reference/cli.md#transpile) does the same, and can show the steps before Go too.
