```osl setup
import "std:ui"
```
## font
```osl norun
auto heading = ui.font("Poppins-Bold.ttf")
def Title() ui.node -> <text font=heading size=32>Hello</text>
log ui.html(Title)
```
## bind, handler
```osl
class Signup (
  string name = "Ada"
  def send(string plan) (
    log self.name "chose" plan
  )
  def view() ui.node (
    // What <input bind=self.name/> and <button on:click=self.send("free")> are.
    return ui.el("column", {}, def(*ui.Children column) (
      column.add(ui.el("input", {bind: ui.bind(self, "name")}))
      column.add(ui.el("button", {"on:click": ui.handler(self.send, "free")}, "Join"))
    ))
  )
)
log ui.html(Signup()).contains("Join")
```
## part
```osl
class Badge (
  string label = "new"
  def view() ui.node -> <text>${self.label}</text>
)
// What <Badge/> is, outside any other tag.
def Page() ui.node -> ui.part("Badge", def() -> Badge(), {})
log ui.html(Page).contains("new")
```
## path
```osl
auto theme = ui.newTheme({accent: "#fa0"})
// What color=theme.accent is: it follows the theme when the theme changes.
def Title() ui.node -> ui.el("text", {color: ui.path(theme.accent, theme, "accent")}, "Hi")
log ui.html(Title).contains("Hi")
```
