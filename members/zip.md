```osl setup
import "std:zip"
import "std:fs"

fs.mkdir("docs", {recursive: true}).unwrap()
fs.writeFile("docs/readme.txt", "read me").unwrap()
zip.compress("docs", "docs.zip").unwrap()
```
## open, Archive.extract, Archive.extractAll
```osl
auto archive = zip.open("docs.zip").unwrap()
archive.extract("docs/readme.txt", "copy.txt").unwrap()
archive.extractAll("unpacked").unwrap()
archive.close().unwrap()

log fs.readFile("copy.txt").unwrap()
log fs.exists("unpacked/docs/readme.txt")
```
