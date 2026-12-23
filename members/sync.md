## lock, unlock, tryLock
```osl
sync.lock("report")
log sync.tryLock("invoice")
sync.unlock("report")
sync.unlock("invoice")
```
## rlock, runlock, withRLock
```osl
object prices = {tea: 2}
// Any number of readers at once, but no writer while they read.
sync.rlock("prices")
log prices.tea
sync.runlock("prices")

log sync.withRLock("prices", def() any -> prices.tea)
```
## Lock.rlock, Lock.runlock
```osl
auto lock = sync.newLock()
int[] scores = [3, 5]
lock.rlock()
log scores.sum()
lock.runlock()
```
