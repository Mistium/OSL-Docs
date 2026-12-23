## orientationFile
```osl norun
// 1 means upright; the other seven say how to turn it.
log exif.orientationFile("holiday.jpg").unwrap()
```
## stripFile
```osl norun
import "std:fs"

// A copy to share, without where and when it was taken.
fs.writeFileBytes("share.jpg", exif.stripFile("holiday.jpg").unwrap()).unwrap()
```
