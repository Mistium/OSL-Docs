## infoFile
```osl
import "std:fs"

fs.writeFile("dot.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="16"/>`).unwrap()
auto size = svg.infoFile("dot.svg").unwrap()
log size.width size.height
```
