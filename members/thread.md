## Channel.tryRecv
```osl
import "std:thread"

auto inbox = thread.channel(4)
log inbox.tryRecv()
inbox.send("hello").unwrap()
log inbox.tryRecv()
```
## Channel.len
```osl
import "std:thread"

auto inbox = thread.channel(4)
inbox.send("one").unwrap()
inbox.send("two").unwrap()
log inbox.len()
```
## Thread.then
```osl
async square(int n) int -> n * n

auto text = square(9).then(def(int n) string -> "the answer is " ++ n.toStr())
log text.wait()
```
## Thread.isDone, Thread.age
```osl
async slow() int (
  thread.sleep(50)
  return 1
)

auto job = slow()
log job.isDone()
job.wait()
log job.isDone() job.age() >= 50
```
