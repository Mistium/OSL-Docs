# Examples for the package reference

One file per package, named like its page in content/packages. Each heading
names the members its example is for, separated by commas: a function by its
name, a method as Type.method. The example shows under each of them.

A fence marked `setup` is put around every example after it, up to the next
setup: the example goes where its `...` line is, or after it. Readers see the
example without its setup, so keep names that explain themselves. Without a
setup the example gets the package's import and nothing else.

The other fence flags are the docs' own (src/lib/markdown.ts), and
`bun examples` compiles and runs every one of these too. Members with no
example here get one from the package's page, if a page example calls them.
