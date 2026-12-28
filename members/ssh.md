```osl setup
import "std:ssh"

auto server = ssh.connect("example.com", {username: "deploy", password: "secret"}).unwrap()
```
## Client.upload, Client.download
```osl norun
server.upload("dist/app", "/srv/app/app").unwrap()
server.download("/var/log/app.log", "app.log").unwrap()
```
## Client.start, Session.write, Session.closeInput, Session.read, Session.wait
```osl norun
auto session = server.start("sort").unwrap()
session.write("pear\napple\n".as<byte[]>).unwrap()
session.closeInput()
log session.read({timeout: 5000}).unwrap()
log "exit code" session.wait().unwrap()
```
```osl setup
import "std:ssh"

auto server = ssh.connect("example.com", {username: "deploy", password: "secret"}).unwrap()
auto files = server.sftp().unwrap()
```
## SFTP.exists, SFTP.readDir
```osl norun
if files.exists("/srv/app").unwrap() (
  log files.readDir("/srv/app").unwrap()
)
```
## SFTP.rename
```osl norun
// Upload under another name first, so nobody ever sees half a file.
files.writeFile("/srv/app/config.new", "port=8080").unwrap()
files.rename("/srv/app/config.new", "/srv/app/config").unwrap()
```
## SFTP.readFileBytes, SFTP.writeFileBytes
```osl norun
byte[] logo = files.readFileBytes("/srv/app/logo.png").unwrap()
files.writeFileBytes("/srv/app/logo-copy.png", logo).unwrap()
```
## SFTP.stat, SFTP.remove
```osl norun
auto old = files.stat("/srv/app/app.old").unwrap()
log old.size old.modTime
files.remove("/srv/app/app.old").unwrap()
```
```osl setup
import "std:ssh"

auto server = ssh.connect("example.com", {username: "deploy", password: "secret"}).unwrap()
```
## Session.close
```osl norun
auto tail = server.start("tail -f /var/log/app.log").unwrap()
log tail.read({timeout: 5000}).unwrap()
tail.close()
```
## Tunnel.close
```osl norun
auto tunnel = server.forward("127.0.0.1:5432", "127.0.0.1:5432").unwrap()
// Use the database as if it were on this machine, then:
tunnel.close()
```
