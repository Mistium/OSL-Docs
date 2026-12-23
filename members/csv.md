## parseRowsFile
```osl
import "std:fs"

fs.writeFile("prices.csv", "tea;2\ncake;4\n").unwrap()
for row in csv.parseRowsFile("prices.csv", {delimiter: ";"}).unwrap() (
  log row[1] "costs" row[2]
)
```
