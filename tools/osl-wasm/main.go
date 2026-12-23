//go:build js && wasm

// Command osl-wasm is the OSL compiler's front end built for the browser. The
// docs site loads it in a web worker to check, format and transpile the code
// people edit, with the same diagnostics `osl lsp check` prints.
//
// It registers six globals:
//
//	oslCheck(request)     -> {"diagnostics": [...]}
//	oslTranspile(request) -> {"diagnostics": [...], "go": "..."}
//	oslBuild(request)     -> {"diagnostics": [...], "files": {"main.go": "..."}, "native": [...]}
//	oslFormat(source)     -> {"source": "..."} or {"error": "..."}
//	oslTree(request)      -> {"tree": [[...]]} or {"error": "..."}
//	oslVersion            -> "9.1.0"
//
// oslTree gives the entry file's syntax tree, as osl transpile --target ast
// prints it, which the site uses to step through a program (src/lib/trace.ts).
//
// oslBuild gives the Go files a build of the program for js/wasm compiles,
// which the site then builds and runs in the browser (public/osl/go-build.js).
//
// A request is JSON: {"files": {"main.osl": "...", "greet.osl": "..."},
// "entry": "main.osl"}. Every file lives in memory under /playground, so
// relative imports between them resolve as they do on disk.
//
// It is built inside an OSL checkout (scripts/osl-assets.ts copies it to
// cmd/osl-docs-wasm there) because it uses the compiler's internal packages.
package main

import (
	"context"
	"encoding/json"
	"fmt"
	goast "go/ast"
	"go/build"
	"go/parser"
	"go/token"
	"io"
	"io/fs"
	"path"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"syscall/js"

	"osl/internal/compiler"
	"osl/internal/compiler/ast"
	"osl/internal/compiler/pipeline"
	"osl/internal/tooling/formatter"
	"osl/packages"
)

var version = "dev"

const root = "/playground"

type diagnostic struct {
	Severity string   `json:"severity"`
	Code     string   `json:"code,omitempty"`
	Message  string   `json:"message"`
	File     string   `json:"file,omitempty"`
	Line     int      `json:"line"`
	Column   int      `json:"column"`
	Length   int      `json:"length"`
	Notes    []string `json:"notes,omitempty"`
	Fix      string   `json:"fix,omitempty"`
	Rendered string   `json:"rendered,omitempty"`
}

type request struct {
	Files map[string]string `json:"files"`
	Entry string            `json:"entry"`
}

var ansi = regexp.MustCompile("\x1b\\[[0-9;]*m")

func plain(text string) string {
	return strings.ReplaceAll(ansi.ReplaceAllString(text, ""), root+"/", "")
}

func relative(file string) string {
	return strings.TrimPrefix(strings.TrimPrefix(file, root), "/")
}

func compile(req request, mode compiler.Mode, inspect *pipeline.Inspection) (result compiler.Result, diagnostics []diagnostic, failure error) {
	if req.Entry == "" {
		req.Entry = "main.osl"
	}
	overlay := map[string]string{}
	for name, source := range req.Files {
		overlay[path.Join(root, path.Clean("/"+name))] = source
	}
	entry := path.Join(root, path.Clean("/"+req.Entry))
	seen := map[string]bool{}
	add := func(d diagnostic) {
		key := fmt.Sprintf("%s:%d:%s", d.File, d.Line, strings.SplitN(d.Message, "\n", 2)[0])
		if seen[key] {
			return
		}
		seen[key] = true
		diagnostics = append(diagnostics, d)
	}
	fromError := func(ce *ast.CompileError) diagnostic {
		message := plain(ce.Message)
		code := ""
		if colon := strings.Index(message, ":"); colon > 0 && !strings.Contains(message[:colon], " ") {
			code = "OSL-" + strings.ToUpper(strings.TrimSuffix(message[:colon], "Error"))
		}
		return diagnostic{Severity: "error", Code: code, Message: message, File: relative(ce.File), Line: ce.Line, Column: ce.Column, Length: ce.Length, Rendered: plain(ce.Error())}
	}
	defer func() {
		if recovered := recover(); recovered != nil {
			if ce, ok := recovered.(*ast.CompileError); ok {
				add(fromError(ce))
				return
			}
			failure = fmt.Errorf("%v", recovered)
		}
	}()
	result, failure = compiler.NewEngine().Compile(context.Background(), compiler.Request{
		Entry:       entry,
		Overlay:     overlay,
		Mode:        mode,
		Inspect:     inspect,
		CachePolicy: compiler.CacheDisabled,
		Target:      compiler.Target{GOOS: "linux", GOARCH: "amd64"},
	})
	// Compile errors carry the rendered source excerpt; the diagnostics
	// list carries codes and fixes. Errors go first so their excerpt wins.
	for _, ce := range result.Errors {
		add(fromError(ce))
	}
	for _, d := range result.Diagnostics {
		if d.Severity == pipeline.DiagnosticSeverityPedantic {
			continue
		}
		out := diagnostic{Severity: string(d.Severity), Code: d.Code, Message: plain(d.Message), File: relative(d.Primary.File), Line: d.Primary.Line, Column: d.Primary.Column, Length: d.Primary.Length, Notes: d.Notes}
		if out.File == "" {
			out.File = relative(entry)
		}
		if d.Fix != nil && d.Fix.Replacement != "" {
			out.Fix = d.Fix.Replacement
		}
		add(out)
	}
	for i := range diagnostics {
		if diagnostics[i].File == "" {
			diagnostics[i].File = relative(entry)
		}
	}
	sort.SliceStable(diagnostics, func(i, j int) bool {
		if diagnostics[i].File != diagnostics[j].File {
			return diagnostics[i].File < diagnostics[j].File
		}
		return diagnostics[i].Line < diagnostics[j].Line
	})
	return result, diagnostics, failure
}

// buildFiles is the Go a js/wasm build of the program compiles: main.go and
// the runtime companion sources it asks for with "//osl:go <set>" lines,
// picked by build constraints as go build would for js/wasm and moved into
// the program's package, as packages.WriteGoSources does on disk for osl run.
// imports lists the packages those files import, and native the C source
// sets it asks for with "//osl:native <set>", which need cgo and so can't
// build for js/wasm. The directives are found the way packages.WriteGoSources
// and packages.WriteNativeSources find them, so a browser build picks the
// same sources osl run does.
func buildFiles(goCode string) (files map[string]string, imports, native []string, err error) {
	// std:process names syscall.SIGHUP, which Go doesn't define for js/wasm;
	// Signal(1) is the same signal on every platform that has one. Remove
	// this once osl.json pins an OSL with the fix (osl/.go PR #127).
	goCode = strings.ReplaceAll(goCode, "OSLsyscall.SIGHUP", "OSLsyscall.Signal(1)")
	files = map[string]string{"main.go": goCode}
	seen := map[string]bool{}
	// importsOf parses a file's imports and says whether it uses cgo, which
	// a build with CgoEnabled false leaves out. Unless it does, its imports
	// join the list.
	importsOf := func(name string, data []byte) (*goast.File, bool, error) {
		parsed, err := parser.ParseFile(token.NewFileSet(), name, data, parser.ImportsOnly)
		if err != nil {
			return nil, false, err
		}
		var paths []string
		for _, spec := range parsed.Imports {
			path, err := strconv.Unquote(spec.Path.Value)
			if err != nil {
				return nil, false, err
			}
			if path == "C" {
				return parsed, true, nil
			}
			paths = append(paths, path)
		}
		for _, path := range paths {
			if !seen[path] {
				seen[path] = true
				imports = append(imports, path)
			}
		}
		return parsed, false, nil
	}
	clause, cgo, err := importsOf("main.go", []byte(goCode))
	if err != nil {
		return nil, nil, nil, err
	}
	if cgo {
		native = append(native, "cgo")
	}
	source := fs.FS(packages.FS)
	ctx := build.Default
	ctx.GOOS, ctx.GOARCH, ctx.CgoEnabled = "js", "wasm", false
	ctx.BuildTags = packages.BuildTags(false)
	ctx.JoinPath = path.Join
	ctx.IsDir = func(name string) bool {
		info, err := fs.Stat(source, name)
		return err == nil && info.IsDir()
	}
	ctx.OpenFile = func(name string) (io.ReadCloser, error) { return source.Open(name) }
	for _, line := range strings.Split(goCode, "\n") {
		line = strings.TrimSpace(line)
		if name, ok := strings.CutPrefix(line, "//osl:native "); ok {
			native = append(native, strings.TrimSpace(name))
			continue
		}
		name, ok := strings.CutPrefix(line, "//osl:go ")
		if !ok {
			continue
		}
		name = strings.TrimSpace(name)
		dir := "runtime/" + name
		entries, err := fs.ReadDir(source, dir)
		if err != nil {
			return nil, nil, nil, err
		}
		for _, entry := range entries {
			file := entry.Name()
			if !strings.HasSuffix(file, ".go") || strings.HasSuffix(file, "_test.go") {
				continue
			}
			if match, err := ctx.MatchFile(dir, file); err != nil || !match {
				continue
			}
			data, err := fs.ReadFile(source, dir+"/"+file)
			if err != nil {
				return nil, nil, nil, err
			}
			parsed, cgo, err := importsOf(file, data)
			if err != nil {
				return nil, nil, nil, err
			}
			if cgo {
				continue
			}
			// Offsets are from the file's start: Pos is 1-based for a file
			// parsed alone in a new FileSet.
			start, end := int(parsed.Name.Pos())-1, int(parsed.Name.End())-1
			renamed := string(data[:start]) + clause.Name.Name + string(data[end:])
			files["osl_"+name+"_"+file] = renamed
		}
	}
	return files, imports, native, nil
}

func hasErrors(diagnostics []diagnostic) bool {
	for _, d := range diagnostics {
		if d.Severity == "error" {
			return true
		}
	}
	return false
}

func reply(value map[string]any) any {
	data, _ := json.Marshal(value)
	return string(data)
}

func decode(args []js.Value) (request, error) {
	var req request
	if len(args) == 0 {
		return req, fmt.Errorf("missing request")
	}
	if err := json.Unmarshal([]byte(args[0].String()), &req); err != nil {
		return req, err
	}
	return req, nil
}

// What a handler adds to the diagnostics: nothing, the generated Go, or the
// files a js/wasm build of it compiles.
type output int

const (
	diagnosticsOnly output = iota
	generatedGo
	buildSources
)

func handler(mode compiler.Mode, want output) js.Func {
	return js.FuncOf(func(_ js.Value, args []js.Value) any {
		req, err := decode(args)
		if err != nil {
			return reply(map[string]any{"error": err.Error()})
		}
		result, diagnostics, failure := compile(req, mode, nil)
		out := map[string]any{"diagnostics": diagnostics}
		if diagnostics == nil {
			out["diagnostics"] = []diagnostic{}
		}
		if failure != nil {
			out["error"] = plain(failure.Error())
		}
		if want == generatedGo && failure == nil {
			out["go"] = string(result.Go)
		}
		if want == buildSources && failure == nil && !hasErrors(diagnostics) {
			if len(result.Go) == 0 {
				out["error"] = "The compiler produced no Go for this program."
			} else if files, imports, native, err := buildFiles(string(result.Go)); err != nil {
				out["error"] = plain(err.Error())
			} else {
				out["files"], out["imports"], out["native"] = files, imports, native
			}
		}
		return reply(out)
	})
}

func main() {
	pipeline.ConfigurePackages(packages.FS)
	pipeline.ConfigureVersion(version)
	js.Global().Set("oslCheck", handler(compiler.ModeAnalysis, diagnosticsOnly))
	js.Global().Set("oslTranspile", handler(compiler.ModeTranspile, generatedGo))
	js.Global().Set("oslBuild", handler(compiler.ModeTranspile, buildSources))
	js.Global().Set("oslFormat", js.FuncOf(func(_ js.Value, args []js.Value) any {
		if len(args) == 0 {
			return reply(map[string]any{"error": "missing source"})
		}
		formatted, err := formatter.Format(args[0].String())
		if err != nil {
			return reply(map[string]any{"error": plain(err.Error())})
		}
		return reply(map[string]any{"source": formatted})
	}))
	js.Global().Set("oslTree", js.FuncOf(func(_ js.Value, args []js.Value) any {
		req, err := decode(args)
		if err != nil {
			return reply(map[string]any{"error": err.Error()})
		}
		view := pipeline.Inspection{Target: pipeline.InspectSyntax, FileOnly: true}
		_, _, failure := compile(req, compiler.ModeAnalysis, &view)
		if failure != nil {
			return reply(map[string]any{"error": plain(failure.Error())})
		}
		return reply(map[string]any{"tree": view.Files[view.Entry]})
	}))
	js.Global().Set("oslVersion", version)
	js.Global().Set("oslReady", true)
	select {}
}
