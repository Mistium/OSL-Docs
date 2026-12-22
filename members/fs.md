## evalSymlinks
```osl norun
// Where a link really leads, such as /usr/bin/python3 to /usr/bin/python3.12.
log fs.evalSymlinks("/usr/bin/python3").unwrap()
```
## modTime
```osl varies
fs.writeFile("notes.txt", "hi").unwrap()
log fs.modTime("notes.txt").unwrap()
```
## syncFile
```osl
fs.writeFile("save.json", "{}").unwrap()
// Once this returns, a power cut can't lose the save.
fs.syncFile("save.json").unwrap()
log fs.exists("save.json")
```
## syncLater, syncPending
```osl
for n in 1 to 3 (
  fs.writeFile("part" ++ n.toStr() ++ ".txt", "data").unwrap()
  fs.syncLater("part" ++ n.toStr() ++ ".txt").unwrap()
)
// Wait for all three at once, before saying they're saved.
fs.syncPending().unwrap()
log "saved"
```
## File.flush
```osl
auto out = fs.open("log.txt", {mode: "w"}).unwrap()
out.write("started\n").unwrap()
out.flush().unwrap()
log fs.readFile("log.txt").unwrap().trim()
out.close().unwrap()
```
## File.readBytes
```osl
fs.writeFile("data.bin", "OSL!").unwrap()
auto file = fs.open("data.bin").unwrap()
log file.readBytes(3).unwrap()
log file.readBytes().unwrap()
file.close().unwrap()
```
## File.grep
```osl
fs.writeFile("app.log", "start\nerror: disk full\nstop\n").unwrap()
auto file = fs.open("app.log").unwrap()
log file.grep("^error").unwrap()
file.close().unwrap()
```
