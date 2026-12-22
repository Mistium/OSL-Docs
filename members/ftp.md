```osl setup
import "std:ftp"

auto conn = ftp.connect("ftp.example.com", {username: "deploy", password: "secret"}).unwrap()
```
## FTP.chdir
```osl norun
conn.chdir("/var/www").unwrap()
log conn.cwd().unwrap()
```
## FTP.uploadDir, FTP.downloadDir
```osl norun
conn.uploadDir("dist", "/var/www").unwrap()
conn.downloadDir("/var/www", "backup").unwrap()
```
## FTP.stat, FTP.setModTime
```osl norun
auto page = conn.stat("/var/www/index.html").unwrap()
log page.size page.isDir

conn.setModTime("/var/www/index.html", 1700000000000).unwrap()
```
## FTP.isConnected
```osl norun
if !conn.isConnected() (
  log "the connection was closed"
)
```
