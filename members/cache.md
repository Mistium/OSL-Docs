## Cache.cleanupExpired
```osl
import "std:thread"

auto sessions = cache.new()
sessions.set("old", 1, {ttl: 1})
sessions.set("new", 2)
thread.sleep(20)
log sessions.cleanupExpired()
log sessions.keys()
```
## Cache.clear
```osl
auto items = cache.new()
items.set("a", 1)
items.clear()
log items.size()
```
## Cache.deleteMany
```osl
auto items = cache.new()
items.set("a", 1)
items.set("b", 2)
items.set("c", 3)
log items.deleteMany(["a", "c", "missing"])
log items.keys()
```
## Cache.forEach
```osl
auto scores = cache.new()
scores.set("ada", 3)
scores.set("grace", 5)
scores.forEach(def(string key, any value) (
  log key value
))
```
## Cache.mapValues
```osl
auto prices = cache.new()
prices.set("tea", "2")
prices.set("cake", "4")
log prices.mapValues(def(string key, any value) any -> key ++ " costs " ++ value.toStr())
```
## Cache.toArray
```osl
auto items = cache.new()
items.set("a", 1)
items.set("b", 2)
for entry in items.toArray() (
  log entry.key entry.value
)
```
## Cache.values
```osl
auto items = cache.new()
items.set("a", 1)
items.set("b", 2)
log items.values()
```
