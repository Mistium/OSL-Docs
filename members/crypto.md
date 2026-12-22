## md5, sha1, sha512
```osl
byte[] data = "hello".as<byte[]>
log crypto.md5(data)
log crypto.sha1(data)
log crypto.sha512(data)
```
## hashFile
```osl
import "std:fs"

fs.writeFile("notes.txt", "hello").unwrap()
log crypto.hashFile("notes.txt").unwrap()
log crypto.hashFile("notes.txt", {algorithm: "md5"}).unwrap()
```
## hashDirectory
```osl
import "std:fs"

fs.mkdir("site/css", {recursive: true}).unwrap()
fs.writeFile("site/index.html", "<h1>Hi</h1>").unwrap()
string before = crypto.hashDirectory("site").unwrap()

fs.writeFile("site/css/main.css", "h1 { color: red }").unwrap()
log crypto.hashDirectory("site").unwrap() == before
```
## randomFloat
```osl varies
log crypto.randomFloat()
log crypto.randomFloat(5, 10)
```
## secureErase
```osl
import "std:fs"

fs.writeFile("secret.txt", "swordfish").unwrap()
crypto.secureErase("secret.txt").unwrap()
log fs.exists("secret.txt")
```
## toHex
```osl
log crypto.toHex("OSL".as<byte[]>)
```
