## addressInfo
```osl norun
auto found = net.addressInfo("osl-lang.org").unwrap()
log found.ips
```
## TCPConn.localAddr, TCPConn.remoteAddr
```osl norun
auto conn = net.connect("tcp", "osl-lang.org:80").unwrap()
log conn.localAddr() "to" conn.remoteAddr()
conn.close().unwrap()
```
## UDPConn.readBytes
```osl norun
auto socket = net.listenUDP("udp", ":9000").unwrap()
auto packet = socket.readBytes(1024).unwrap()
log packet.data.len "bytes from" packet.addr
```
