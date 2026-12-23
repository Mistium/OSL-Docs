```osl setup
import "std:serve"

auto app = serve.new()
...
app.run(":8080").unwrap()
```
## logger, requestID, corsOpen
```osl norun
app.use(serve.logger(), serve.requestID(), serve.corsOpen())
app.get("/", def(*serve.Context c) -> c.text(200, "hello"))
```
## cors
```osl norun
app.use(serve.cors("https://osl-lang.org", "GET, POST", "Content-Type"))
```
## basicAuth, noCache
```osl norun
auto admin = app.group("/admin", serve.basicAuth("ada", "swordfish"), serve.noCache())
admin.get("/", def(*serve.Context c) -> c.text(200, "the control room"))
```
## maxBodySize, timeLimit
```osl norun
// 5 MB at most, and no more than 10 seconds.
app.post("/upload", serve.maxBodySize(5000000), serve.timeLimit(10000), def(*serve.Context c) (
  c.text(200, "got " ++ c.bodyBytes().len ++ " bytes")
))
```
## requireHeader
```osl norun
app.post("/hook", serve.requireHeader("X-Hook-Secret", "swordfish"), def(*serve.Context c) (
  c.text(200, "thanks")
))
```
## setKey
```osl norun
app.use(serve.setKey("region", "eu"))
app.get("/", def(*serve.Context c) -> c.text(200, "served from " ++ c.get("region").toStr()))
```
## Router.put, Router.patch, Router.delete
```osl norun
app.put("/notes/:id", def(*serve.Context c) -> c.text(200, "replaced " ++ c.param("id")))
app.patch("/notes/:id", def(*serve.Context c) -> c.text(200, "changed " ++ c.param("id")))
app.delete("/notes/:id", def(*serve.Context c) -> c.text(200, "deleted " ++ c.param("id")))
```
## Router.any, Router.head, Router.options
```osl norun
app.any("/echo", def(*serve.Context c) -> c.text(200, c.method()))
app.head("/health", def(*serve.Context c) -> c.status(200))
app.options("/health", def(*serve.Context c) -> c.status(204))
```
## Router.bodyLimit
```osl norun
app.bodyLimit(1000000)
```
## Router.staticFile
```osl norun
app.staticFile("/favicon.ico", "assets/favicon.ico")
```
## Router.ws, Context.upgrade
```osl norun
import "std:ws"

auto chat = ws.new()
chat.on("message", def(*ws.Connection conn, string text) -> chat.broadcast(text))
app.ws("/chat", chat)

// Or decide for yourself who gets in, then hand the request over.
app.get("/private", def(*serve.Context c) (
  if c.bearer() == null (
    c.unauthorized("sign in first")
    return
  )
  c.upgrade(chat).unwrap()
))
```
```osl setup
import "std:serve"

auto app = serve.new()
app.post("/", def(*serve.Context c) (
  ...
))
app.run(":8080").unwrap()
```
## Context.unauthorized
```osl norun
if c.bearer() == null (
  c.unauthorized("sign in first")
  return
)
c.text(200, "welcome back")
```
## Context.internalError
```osl norun
import "std:fs"

switch fs.readFile("notes.txt") (
  case ok(text)
    c.text(200, text)
  case err(_)
    c.internalError("the notes couldn't be read")
)
```
## Context.notFound, Context.forbidden
```osl norun
auto note = {owner: "ada", text: "milk"}
if c.param("id") != "1" (
  c.notFound("there's no note with that id")
  return
)
if note.owner != "ada" (
  c.forbidden("that note is someone else's")
  return
)
c.json(200, note)
```
## Context.header, Context.hasHeader, Context.addHeader
```osl norun
string language = c.header("Accept-Language") ?? "en"
if c.hasHeader("X-Preview", "yes") (
  c.addHeader("Vary", "X-Preview")
)
c.text(200, language)
```
## Context.accepts, Context.userAgent, Context.referer
```osl norun
if c.accepts("text/html") (
  c.html(200, "<h1>Hello</h1>")
) else (
  c.json(200, {hello: true, client: c.userAgent(), from: c.referer()})
)
```
## Context.bearer
```osl norun
string? token = c.bearer()
if token == null (
  c.unauthorized("send your token as a Bearer header")
  return
)
c.text(200, "welcome")
```
## Context.credentials
```osl norun
auto who = c.credentials()
if who == null or who.username != "ada" (
  c.unauthorized("who are you?")
  return
)
c.text(200, "hello " ++ who.username)
```
## Context.method, Context.path, Context.host, Context.scheme, Context.fullURL
```osl norun
log c.method() c.path()
log c.fullURL() == c.scheme() ++ "://" ++ c.host() ++ c.path()
```
## Context.ip, Context.remoteAddr
```osl norun
log "request from" c.ip() "(" ++ c.remoteAddr() ++ ")"
```
## Context.queryAll, Context.queryBool
```osl norun
// /?debug=true&page=2
log c.queryBool("debug", false).unwrap()
log c.queryAll()
```
## Context.isForm
```osl norun
if c.isForm() (
  c.text(200, "hello " ++ (c.formValue("name") ?? "you"))
  return
)
c.badRequest("send a form")
```
## Context.contentType, Context.isJSON, Context.bodyJSONArray
```osl norun
if !c.isJSON() (
  c.text(415, "send JSON, not " ++ c.contentType())
  return
)
array items = c.bodyJSONArray().unwrap()
c.json(200, {count: items.len})
```
## Context.bodyBytes
```osl norun
import "std:fs"

fs.writeFileBytes("upload.bin", c.bodyBytes()).unwrap()
c.text(200, "saved")
```
## Context.formFile
```osl norun
import "std:fs"

auto photo = c.formFile("photo").unwrap()
fs.writeFileBytes("uploads/latest.jpg", photo.data).unwrap()
c.json(200, {name: photo.filename, size: photo.size})
```
## Context.cookies, Context.clearCookie
```osl norun
log c.cookies()
// Sign out.
c.clearCookie("session")
c.text(200, "bye")
```
## Context.file, Context.attachment
```osl norun
if c.query("download") == "yes" (
  c.attachment("reports/june.pdf", "June report.pdf")
) else (
  c.file("reports/june.pdf")
)
```
## Context.send
```osl norun
c.send(200, "text/css", "body { color: teal }")
```
## Context.flush
```osl norun
import "std:thread"

for n in 1 to 5 (
  c.text(200, "tick " ++ n.toStr() ++ "\n")
  c.flush()
  thread.sleep(1000)
)
```
## Context.abort, Context.isAborted, Context.isWritten, Context.responseSize
```osl norun
if c.header("X-Api-Key") == null (
  c.abort(401)
)
log c.isAborted() c.isWritten() c.responseSize()
```
## Context.isAjax, Context.isWebSocket
```osl norun
log c.isAjax() c.isWebSocket()
```
## Context.body, Context.bodyJSON
```osl norun
auto sent = c.bodyJSON()
if sent.isErr() (
  c.text(400, "that isn't JSON: " ++ c.body())
  return
)
c.json(200, sent.unwrap())
```
## Context.headers
```osl norun
c.json(200, c.headers())
```
## Context.status
```osl norun
// Nothing to send back, and that's fine.
c.status(204)
```
```osl setup
import "std:serve"

auto app = serve.new()
```
## Router.runTLS
```osl norun
app.get("/", def(*serve.Context c) -> c.text(200, "hello"))
app.runTLS(":443", "cert.pem", "key.pem").unwrap()
```
## Router.ui
```osl norun
import "std:ui"

class Counter (
  int count = 0
  def add() (
    self.count += 1
  )
  def view() ui.node (
    return <button on:click=self.add>${self.count}</button>
  )
)
app.ui("/", def() -> Counter())
app.run(":8080").unwrap()
```
## Router.locals
```osl norun
app.locals({site: "My notes"})
```
