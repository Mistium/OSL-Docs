```osl setup
import "std:raylib"
import "std:raygui"

raylib.runWindow(def(ms) (
  ...
)).unwrap()
```
## disable, enable, setState
```osl norun
raygui.disable()
raygui.button({x: 20, y: 20, width: 120, height: 28}, "Not yet")
raygui.enable()

// How a control looks when it's held down, for a style guide.
raygui.setState("pressed")
raygui.button({x: 20, y: 60, width: 120, height: 28}, "Pressed")
raygui.setState("normal")
```
## setTooltip, enableTooltip, disableTooltip
```osl norun
raygui.enableTooltip()
raygui.setTooltip("Writes the file to disk")
raygui.button({x: 20, y: 20, width: 100, height: 28}, "Save")
raygui.disableTooltip()
```
## groupBox, panel, line, statusBar, windowBox
```osl norun
raygui.panel({x: 10, y: 10, width: 300, height: 200}, "Settings")
raygui.groupBox({x: 24, y: 50, width: 270, height: 60}, "Sound")
raygui.line({x: 24, y: 125, width: 270, height: 12}, "More")
raygui.statusBar({x: 1, y: 420, width: 800, height: 24}, "Ready")
if raygui.windowBox({x: 340, y: 10, width: 200, height: 120}, "About") (
  log "closed"
)
```
## gridCell
```osl norun
auto cell = raygui.gridCell({x: 20, y: 20, width: 240, height: 240}, 30)
if cell != null (
  log "over column" cell.column "row" cell.row
)
```
## icon, setIconScale
```osl norun
raygui.icon(5, {x: 20, y: 20}, {scale: 3, color: "black"})
raygui.setIconScale(2)
```
## setStyle, style, styleColor, setAlpha
```osl norun
raygui.setStyle("default", "text_size", 18)
raygui.setStyle("button", "base_color_normal", "#c299cf")
log raygui.style("default", "text_size")
log raygui.styleColor("button", "base_color_normal")
raygui.setAlpha(0.8)
```
## loadStyle, loadStyleDefault
```osl norun
raygui.loadStyle("dark.rgs").unwrap()
raygui.loadStyleDefault()
```
## textWidth
```osl norun
string label = "Save and close"
raygui.button({x: 20, y: 20, width: raygui.textWidth(label) + 24, height: 28}, label)
```
```osl setup
import "std:raylib"
import "std:raygui"
```
## buttonGroup, cycleButton, toggleSwitch
```osl norun
int size = 1

raylib.runWindow(def(ms) (
  size = raygui.buttonGroup({x: 20, y: 20, width: 80, height: 28}, ["Small", "Medium", "Large"], size)
  size = raygui.cycleButton({x: 20, y: 60, width: 80, height: 28}, ["Small", "Medium", "Large"], size)
  size = raygui.toggleSwitch({x: 20, y: 100, width: 240, height: 28}, ["Small", "Medium", "Large"], size)
)).unwrap()
```
## toggle, labelButton
```osl norun
boolean muted = false

raylib.runWindow(def(ms) (
  muted = raygui.toggle({x: 20, y: 20, width: 100, height: 28}, "Mute", muted)
  if raygui.labelButton({x: 20, y: 60, width: 100, height: 24}, "Forgot it?") (
    log "clicked"
  )
)).unwrap()
```
## colorPicker, colorPanel, colorBarHue, colorBarAlpha
```osl norun
any tint = {r: 47, g: 111, b: 235, a: 255}
number hue = 210
number alpha = 1

raylib.runWindow(def(ms) (
  tint = raygui.colorPicker({x: 20, y: 20, width: 160, height: 160}, "", tint)

  // The same thing in parts, to lay out yourself.
  tint = raygui.colorPanel({x: 240, y: 20, width: 160, height: 160}, "", tint)
  hue = raygui.colorBarHue({x: 410, y: 20, width: 20, height: 160}, "", hue)
  alpha = raygui.colorBarAlpha({x: 240, y: 190, width: 160, height: 20}, "", alpha)
)).unwrap()
```
## tabs
```osl norun
int tab = 1

raylib.runWindow(def(ms) (
  auto after = raygui.tabs({x: 20, y: 20, width: 300, height: 28}, ["Notes", "Tasks"], tab)
  tab = after.selected
  if after.closed != null (
    log "close tab" after.closed
  )
)).unwrap()
```
## valueBar, valueField, scrollSlider
```osl norun
number volume = 0.5
object count = {value: 3, editing: false}
int at = 0

raylib.runWindow(def(ms) (
  volume = raygui.valueBar({x: 20, y: 20, width: 200, height: 20}, volume, {max: 1, textLeft: "Vol"})
  count = raygui.valueField({x: 20, y: 60, width: 100, height: 28}, count, {min: 0, max: 99})
  at = raygui.scrollSlider({x: 240, y: 20, width: 16, height: 200}, at, {max: 50})
)).unwrap()
```
## scrollView
```osl norun
any scrolled = {x: 0, y: 0}

raylib.runWindow(def(ms) (
  auto area = {x: 20, y: 20, width: 200, height: 150}
  auto now = raygui.scrollView(area, {x: 1, y: 1, width: 180, height: 600}, {scroll: scrolled})
  scrolled = now.scroll
  raylib.text("A long list", {x: 30, y: 30 + now.scroll.y}, {size: 16, color: "black"})
)).unwrap()
```
## inputDialog
```osl norun
object answer = {text: "", editing: true}

raylib.runWindow(def(ms) (
  auto reply = raygui.inputDialog({x: 200, y: 120, width: 300, height: 140}, answer, {
    title: "Rename",
    message: "A new name",
    buttons: ["Cancel", "Rename"]
  })
  if reply.button == 2 (
    log "renamed to" reply.text
  )
)).unwrap()
```
