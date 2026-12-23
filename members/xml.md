```osl setup
import "std:xml"

auto doc = xml.parse(`<books><book id="1">Dune</book><book>Emma</book></books>`).unwrap()
```
## Document.find
```osl
auto first = doc.find("book")
if first != null (
  log first.name first.text first.attrs["id"]
)
```
## Document.hasAttr
```osl
log doc.hasAttr("book", "id") doc.hasAttr("book", "isbn")
```
