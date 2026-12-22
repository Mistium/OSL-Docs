```osl setup
import "std:ui"
```
## font
```osl norun
auto heading = ui.font("Poppins-Bold.ttf")
def Title() ui.node -> <text font=heading size=32>Hello</text>
log ui.html(Title)
```
## bind, handler, part, path
```osl
class Signup (
  string name = ""
  def send(string plan) (
    log self.name "chose" plan
  )
  def view() ui.node (
    // bind= and on:click= are how tags write ui.bind and ui.handler.
    return <column>
      <input bind=self.name/>
      <button on:click=self.send("free")>Join</button>
    </column>
  )
)
Signup form = Signup()
form.name = "Ada"
form.send("free")
```
