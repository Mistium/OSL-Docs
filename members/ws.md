```osl setup
import "std:ws"

auto server = ws.new({address: ":8080"})
...
server.run().unwrap()
```
## Server.broadcast
```osl norun
server.on("message", def(*ws.Connection conn, string text) (
  server.broadcast(text)
))
```
## Server.allowAllOrigins
```osl norun
// Let web pages from other sites connect too.
server.allowAllOrigins()
```
## Server.off, Connection.off
```osl norun
auto greet = def(*ws.Connection conn) (
  conn.send("welcome").unwrap()
)
server.on("connect", greet)
log server.off("connect", greet)
```
## Connection.data, Connection.delete
```osl norun
server.on("connect", def(*ws.Connection conn) (
  conn.set("name", "guest")
  log conn.data()
  conn.delete("name")
))
```
## Connection.headers
```osl norun
server.on("connect", def(*ws.Connection conn) (
  log "from" conn.headers()["Origin"]
))
```
```osl setup
import "std:ws"

auto server = ws.new({address: ":8443"})
```
## Server.runTLS
```osl norun
server.runTLS("cert.pem", "key.pem").unwrap()
```
