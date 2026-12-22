## evalFile
```osl
import "std:fs"

fs.writeFile("double.lua", "return 21 * 2").unwrap()
log lua.evalFile("double.lua").unwrap()
```
## State.runFile, State.evalFile
```osl
import "std:fs"

fs.writeFile("setup.lua", "greeting = 'hello'").unwrap()
fs.writeFile("ask.lua", "return greeting .. ' from Lua'").unwrap()

auto state = lua.new()
state.runFile("setup.lua").unwrap()
log state.evalFile("ask.lua").unwrap()
state.close()
```
