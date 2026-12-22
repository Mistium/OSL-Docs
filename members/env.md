## all
```osl
env.set("DOCS_NAME", "ada").unwrap()
log env.all()["DOCS_NAME"]
```
## keys
```osl
env.set("DOCS_NAME", "ada").unwrap()
log env.keys().contains("DOCS_NAME")
```
## from, stringify
```osl
auto settings = env.from({PORT: 8080, NAME: "my app"})
log settings.get("PORT")

log env.stringify({PORT: 8080, NAME: "my app"})
```
## File.clear
```osl
auto settings = env.from({PORT: 8080})
settings.clear()
log settings.has("PORT")
```
## File.read
```osl
import "std:fs"

fs.writeFile("app.env", "PORT=8080\n").unwrap()
auto settings = env.parseFile("app.env").unwrap()

// Something else changed the file, so read it again.
fs.writeFile("app.env", "PORT=9090\n").unwrap()
settings.read().unwrap()
log settings.get("PORT")
```
## File.has, File.number, File.bool
```osl
auto settings = env.parse("RATIO=0.75\nDEBUG=true")
log settings.has("RATIO")
log settings.number("RATIO", 1).unwrap()
log settings.bool("DEBUG", false).unwrap()
```
