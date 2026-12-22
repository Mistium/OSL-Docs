```osl setup
import "std:ui"
import "std:layout"

...
for box in layout.boxes(page, {width: 300, height: 120}) (
  log box.tag box.x box.y box.width box.height
)
```
## row, spacer
```osl
auto page = layout.row({width: "fill"}, [
  layout.box({width: 40, height: 20}, []),
  layout.spacer(),
  layout.box({width: 40, height: 20}, [])
])
```
## box
```osl
auto page = layout.box({pad: 10}, [
  layout.box({width: 80, height: 20}, []),
  layout.box({width: 80, height: 20}, [])
])
```
## stack, absolute
```osl
auto page = layout.stack({}, [
  layout.box({width: 200, height: 80}, []),
  layout.absolute({pad: 10}, [layout.box({width: 20, height: 20}, [])])
])
```
## grid
```osl
auto page = layout.grid({columns: 2, gap: 10, width: 210}, [
  layout.box({height: 20}, []),
  layout.box({height: 20}, []),
  layout.box({height: 20}, [])
])
```
## scroll
```osl
auto page = layout.scroll({width: 100, height: 50}, [
  layout.box({width: 80, height: 40}, []),
  layout.box({width: 80, height: 40}, [])
])
```
```osl setup
import "std:ui"
import "std:layout"

...
log form.children.len
```
## input, checkbox, editor, image, link
```osl
auto form = layout.column({gap: 8}, [
  layout.input({placeholder: "Name"}),
  layout.checkbox({checked: true}),
  layout.editor({width: 300, height: 80}),
  layout.image({src: "logo.png", width: 32}),
  layout.link({href: "https://osl-lang.org"}, "The docs")
])
```
