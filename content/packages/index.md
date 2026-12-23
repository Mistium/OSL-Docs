---
description: Everything that ships with the compiler. Pick what you want to do, or look a package up, and see working code for it.
---

# Standard library

Every package here is part of OSL, so there's nothing to install. Import one with `import "std:name"` and use it.

## What do you want to do?

:::pick
### Read a JSON file

Turn text into a struct of yours with [json](json.md), so a missing or misspelt field is caught. [fs](fs.md) reads the file.

```osl
import "std:fs"
import "std:json"

struct Player (
  string name = ""
  int score = 0
)

string saved = `{"name": "Ada", "score": 12}`
fs.writeFile("player.json", saved).unwrap()

string text = fs.readFile("player.json").unwrap()
Player player = json.parse<Player>(text).unwrap()
log player.name "has" player.score "points"
```

### Work through a spreadsheet

Rows come out as objects with the column names as keys. That's [csv](csv.md).

```osl
import "std:csv"

string text = "item,price\ntea,2\ncake,4\n"
number total = 0
for row in csv.parse(text).unwrap() (
  log row.item "costs" row.price
  total += row.price.as<number>
)
log "all of it:" total
```

### Get something from the web

[requests](requests.md) sends it, waits, and gives you a result to check.

```osl norun
import "std:requests"

auto reply = requests.get("https://api.github.com/zen", {timeout: 5000})
switch reply (
  case ok(page)
    log page.status page.body
  case err(e)
    log "no luck: " ++ e.message
)
```

### Run a web server

[serve](serve.md) has routes, JSON, cookies, uploads and static files.

```osl norun
import "std:serve"

auto app = serve.new()
app.get("/", def(*serve.Context c) -> c.text(200, "Hello!"))
app.get("/hello/:name", def(*serve.Context c) (
  c.json(200, {hello: c.param("name")})
))
app.run(":8080").unwrap()
```

### Keep things in a database

[db](db.md) is SQLite, in one file or in memory. No server to set up.

```osl
import "std:db"

auto conn = db.open(":memory:").unwrap()
conn.exec("CREATE TABLE notes (id INTEGER PRIMARY KEY, text TEXT)").unwrap()
conn.insert("notes", {text: "Buy milk"}).unwrap()
conn.insert("notes", {text: "Water the plants"}).unwrap()

for note in conn.queryMap("SELECT id, text FROM notes ORDER BY id").unwrap() (
  log note.id note.text
)
conn.close().unwrap()
```

### Do several things at once

`async` starts a thread and `wait` collects its answer. [thread](thread.md) has the rest.

```osl
import "std:thread"

async brew(string drink, int ms) string (
  thread.sleep(ms)
  return drink ++ " is ready"
)

auto tea = brew("tea", 40)
auto coffee = brew("coffee", 20)
log "waiting for both"
log tea.wait()
log coffee.wait()
```

### Make a window with buttons

Write the interface as tags with [ui](ui.md), and show it with [window](window.md).

```osl norun
import "std:ui"
import "std:window"

class Counter (
  int count = 0
  def add() (
    self.count += 1
  )
  def view() ui.node (
    return <column pad=24 gap=12 align=center>
      <text size=28 weight=bold>${self.count}</text>
      <button on:click=self.add>Add one</button>
    </column>
  )
)

*window.Window main = window.create({title: "Counter", width: 300, height: 200}).unwrap()
main.show(def() -> Counter())
window.run()
```

### Make a game

[raylib](raylib.md) draws and reads the keyboard. Your function runs once a frame.

```osl norun
import "std:raylib"

number x = 20
raylib.runWindow(def(ms) (
  if raylib.isKeyDown("right") (
    x += 0.3 * ms
  )
  if raylib.isKeyDown("left") (
    x -= 0.3 * ms
  )
  raylib.circle({x: x, y: 225}, 24, "#f9e2af")
), {width: 800, height: 450, title: "Move", background: "#181825"}).unwrap()
```

### Resize or draw a picture

[img](img.md) opens PNG, JPEG, WebP and more, edits them, and saves PNG, JPEG, GIF, BMP or TIFF.

```osl
import "std:img"

auto pic = img.new(120, 80, {fill: "#2f6feb"})
pic.circle({x: 60, y: 40}, 24, {fill: "white"})
pic.save("badge.png").unwrap()

auto small = img.decodeFile("badge.png").unwrap().resize(60, 40)
log small.width() small.height() small.pixel(30, 20)
```

### Work with dates

[date](date.md) parses them, does the sums and prints them how you like.

```osl
import "std:date"

auto party = date.parse("2027-03-20").unwrap()
auto today = date.parse("2027-02-27").unwrap()
log party.since(today).days() "days to go"
log party.format("dddd D MMMM")
```

### Store a password

Never keep the password itself. [crypto](crypto.md) makes something you can check it against.

```osl
import "std:crypto"

string stored = crypto.hashPassword("correct horse").unwrap()
log crypto.verifyPassword("correct horse", stored)
log crypto.verifyPassword("wrong horse", stored)
```

### Check what someone sent you

Describe good data with [schema](schema.md), and it tells you everything that's wrong.

```osl
import "std:schema"

auto signup = schema.object({
  name: schema.string().minLen(2),
  age: schema.integer().min(13)
})
auto answer = try(signup.parse({name: "A", age: 9}))
log answer.unwrapErr().message
```

### Find things in text

[regex](regex.md) finds, replaces and splits by a pattern.

```osl
import "std:regex"

string text = "Call 555-0142 or 555-0199 before noon"
log regex.findAll("\\d{3}-\\d{4}", text)
log regex.replace("\\d{4}", text, "****")
```

### Run another program

[process](process.md) runs it and gives you what it printed.

```osl
import "std:process"

auto done = process.run("sort", [], {input: "pear\napple\nfig\n"}).unwrap()
log done.stdout.trim()
```

### Pick something at random

[random](random.md) for games and samples. For secrets, use [crypto](crypto.md).

```osl varies
import "std:random"

log "You rolled" random.int(1, 6)
log random.item(["rock", "paper", "scissors"])
log random.shuffle([1, 2, 3, 4, 5])
```

### Print a table in the terminal

[tui](tui.md) does tables, boxes, bars, colours and questions.

```osl
import "std:tui"

log tui.table(["Drink", "Price"], [["tea", "2"], ["coffee", "3"]])
log tui.barChart([["mon", 3], ["tue", 8], ["wed", 5]], 24, false)
```

:::

## Every package

Each one has a page that walks through it, then lists everything in it with an example.

::packages
