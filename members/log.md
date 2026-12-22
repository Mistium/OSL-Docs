## clear
```osl norun
// Start each redraw with an empty screen.
log.clear()
log.info("12 files watched")
```
## enableHistory
```osl varies
log.disableHistory()
log.info("not kept")
log.enableHistory()
log.info("kept")
```
## log
```osl varies
string level = "warn"
log.log(level, "disk is %d%% full", 91)
```
## trace
```osl varies
log.setLevel("debug")
log.trace("entering the save loop")
```
