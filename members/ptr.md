## addressOf
```osl varies
object settings = {theme: "dark"}
log ptr.addressOf(settings)
```
## alignOf
```osl
log ptr.alignOf(1) ptr.alignOf(true)
```
## equalPointers
```osl
int[] a = [1, 2]
int[] b = [1, 2]
log a == b
log ptr.equalPointers(a, a) ptr.equalPointers(a, b)
```
## offsetOf
```osl norun
import "std:img"

log ptr.offsetOf(img.new(2, 2), "width")
```
## sliceCap
```osl
int[] items = [1, 2, 3]
log ptr.sliceCap(items) >= items.len
```
## sliceData, stringData
```osl varies
int[] items = [1, 2, 3]
log ptr.sliceData(items)
log ptr.stringData("hello")
```
