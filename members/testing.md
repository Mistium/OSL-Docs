## fail
```osl
auto failure = testing.throws(def() ( testing.fail("the queue should never be empty here") ))
log failure.message
```
