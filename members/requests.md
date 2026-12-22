## head
```osl norun
auto page = requests.head("https://osl-lang.org").unwrap()
log page.status page.headers
```
## options
```osl norun
auto reply = requests.options("https://api.example.com/users").unwrap()
log reply.status
```
## patch
```osl norun
auto reply = requests.patch("https://api.example.com/users/42", {json: {name: "Ada"}}).unwrap()
log reply.status
```
## request
```osl norun
string method = "DELETE"
auto reply = requests.request(method, "https://api.example.com/users/42").unwrap()
log reply.status
```
## Stream.headers
```osl norun
auto download = requests.stream("GET", "https://example.com/big.zip").unwrap()
log download.headers()["Content-Length"]
download.close().unwrap()
```
