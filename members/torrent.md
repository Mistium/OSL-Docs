```osl setup
import "std:torrent"
import "std:fs"

fs.writeFile("notes.txt", "hello torrent " * 1000).unwrap()
auto t = torrent.fromPath("notes.txt", {pieceLength: 16384}).unwrap()
```
## Torrent.pieces, Torrent.isPrivate
```osl
log t.pieces()
log t.isPrivate()
```
## Torrent.encode
```osl
fs.writeFileBytes("notes.torrent", t.encode()).unwrap()
log torrent.decodeFile("notes.torrent").unwrap().name()
```
## Torrent.clone
```osl
auto copy = t.clone()
copy.addTracker("udp://tracker.example:80")
log t.trackers().len copy.trackers().len
```
```osl setup
import "std:torrent"

auto client = torrent.newClient({dir: "downloads"}).unwrap()
```
## Torrent.downloadTo, Client.addTorrent
```osl norun
auto t = torrent.decodeFile("notes.torrent").unwrap()
t.downloadTo("downloads").unwrap()

// Or as one of several a client is looking after.
log client.addTorrent(t).unwrap().path()
```
## Client.dir, Client.downloads
```osl norun
log client.dir()
for download in client.downloads() (
  log download.path()
)
```
## Download.pause, Download.resume, Download.addPeers, Download.path, Download.metainfo
```osl norun
string link = "magnet:?xt=urn:btih:c9e15763f722f23e98a29decdfae341b98d53056"
auto download = client.addMagnet(link).unwrap()
download.addPeers(["203.0.113.7:6881"]).unwrap()
download.pause().unwrap()
download.resume().unwrap()
log download.metainfo().name() "goes to" download.path()
```
## Download.infoHash, Download.files, Download.close
```osl norun
string link = "magnet:?xt=urn:btih:c9e15763f722f23e98a29decdfae341b98d53056"
auto download = client.addMagnet(link).unwrap()
log download.infoHash()
download.wait().unwrap()
for file in download.files() (
  log file.path file.bytesCompleted "of" file.length
)
download.close()
```
```osl setup
import "std:torrent"
```
## downloadMagnet
```osl norun
string link = "magnet:?xt=urn:btih:c9e15763f722f23e98a29decdfae341b98d53056"
auto done = torrent.downloadMagnet(link, "downloads").unwrap()
log "saved" done.name "to" done.path
```
