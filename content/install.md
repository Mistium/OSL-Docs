---
description: Install the compiler, check it works, and set up your editor. About two minutes.
---

# Install OSL

One line installs everything on macOS and Linux. The programs you build with OSL need none of it: they are single files that run on their own.

:::steps
### Install OSL

::install

That sets up `osl`, the compiler, and `opal`, the project and package manager. OSL compiles your code to [Go](https://go.dev), and Go turns it into a native executable, so the installer also adds Go and Git if you don't have them. It adds SDL2 as well, which only windows and games use.

### Check it

```bash
osl version
opal version
```

Both print a version number. If your shell can't find them, open a new terminal so it picks up the updated `PATH`.

### Run something

Make a file called `hello.osl`:

```osl
log "Hello from OSL"
```

```output
Hello from OSL
```

Then run it:

```bash
osl run hello.osl
```

The first build takes a few seconds while Go compiles OSL's runtime. After that, builds come from a cache and take a fraction of a second.
:::

> [!note] On Windows
> The installer doesn't run on Windows. Use it inside [WSL](https://learn.microsoft.com/windows/wsl/install), or try OSL in [the playground](/playground), which needs nothing installed.

## Set up your editor

`osl lsp` is a language server: diagnostics as you type, completion, hover types, go to definition, rename, formatting and quick fixes. Any editor that speaks the Language Server Protocol can use it. Point the editor's LSP client at the command `osl lsp` for files ending in `.osl`.

For Neovim, for example:

```lua
vim.lsp.config("osl", {
  cmd = { "osl", "lsp" },
  filetypes = { "osl" },
  root_markers = { "opal.json", ".git" },
})
vim.lsp.enable("osl")
vim.filetype.add({ extension = { osl = "osl" } })
```

You can also check a whole project from the terminal, which is what the editor sees:

```bash
osl lsp check main.osl
```

## Build from source

The compiler is open source. To build the newest version yourself you need Git and [Go](https://go.dev/dl/) 1.25 or newer:

```bash
git clone https://git.rotur.dev/osl/.go osl
cd osl
go build -o osl .
./osl setup        # installs it as the osl and opal commands
```

## Keep it up to date

```bash
osl update
```

`osl uninstall` removes it again.

## Next

:::cards
- [Your first program](learn/first-program.md): write, run and compile a program, line by line.
- [The playground](/playground): try OSL in your browser before you install anything.
:::
