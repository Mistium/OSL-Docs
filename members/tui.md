## clearLines
```osl norun
import "std:thread"

for n in 1 to 3 (
  log "step " ++ n.toStr() ++ " of 3"
  thread.sleep(400)
  tui.clearLines(1)
)
log "done"
```
## moveUp, moveDown, moveLeft, moveRight
```osl norun
log "first"
log "second"
tui.moveUp(2)
tui.moveRight(6)
log " (this was changed later)"
tui.moveDown(1)
tui.moveLeft(1)
```
## saveCursor, restoreCursor
```osl norun
import "std:thread"

tui.saveCursor()
log "thinking…"
thread.sleep(800)
tui.restoreCursor()
log "done     "
```
## keyPressed
```osl norun
import "std:thread"

while !tui.keyPressed() (
  log "press any key to stop"
  thread.sleep(500)
)
```
## vertical
```osl
for row in tui.vertical(3) (
  log row
)
```
## Screen.clear
```osl norun
auto screen = tui.newScreen({width: 20, height: 3})
screen.set(1, 1, "one")
screen.clear()
screen.set(1, 1, "two")
screen.render()
```
