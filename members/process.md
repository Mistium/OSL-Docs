## kill, signal
```osl norun
import "std:thread"

int pid = 48213
// Ask it to finish what it's doing first, and only then insist.
process.signal(pid, "SIGTERM").unwrap()
thread.sleep(3000)
if process.isRunning(pid) (
  process.kill(pid).unwrap()
)
```
## Child.kill
```osl
auto child = process.start("sleep", ["60"]).unwrap()
child.kill().unwrap()
log process.isRunning(child.pid())
```
