```osl setup
import "std:window"

*window.Window main = window.create({title: "Notes", width: 400, height: 300}).unwrap()
...
window.run()
```
## Window.maximize, Window.minimize, Window.restore, Window.setFullscreen
```osl norun
main.maximize()
main.restore()
main.setFullscreen(true)
main.setFullscreen(false)
main.minimize()
```
## Window.hide, Window.unhide, Window.isVisible
```osl norun
main.hide()
log main.isVisible()
main.unhide()
```
## Window.resize, Window.setMinSize, Window.center, Window.position
```osl norun
main.resize(800, 600)
main.setMinSize(320, 240)
main.center()
log main.position()
```
## Window.setTitle, Window.title
```osl norun
main.setTitle("Notes (unsaved)")
log main.title()
```
## Window.focus, Window.isFocused, focused
```osl norun
main.focus()
log main.isFocused()

auto front = window.focused()
if front != null (
  log front.title()
)
```
## Window.saveFile, Window.pickFolder
```osl norun
string? path = main.saveFile({name: "notes.txt"}).unwrap()
if path != null (
  log "saving to" path
)
log main.pickFolder().unwrap() ?? "no folder picked"
```
## Window.close, Window.requestClose, Window.shouldClose
```osl norun
// Ask first, so an onClose handler can say no.
main.requestClose()
log main.shouldClose()
// Or don't ask.
main.close()
```
## Window.duplicate, Window.content
```osl norun
auto second = main.duplicate().unwrap()
log second.content() == main.content()
```
```osl setup
import "std:window"
```
## all, displays
```osl norun
log window.all().len "windows open"
for screen in window.displays() (
  log screen.name screen.width screen.height
)
```
