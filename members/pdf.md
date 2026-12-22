```osl setup
import "std:pdf"

auto doc = pdf.new({pageSize: "a5"})
```
## Document.setTitle, Document.setAuthor, Document.setSubject, Document.subject
```osl
doc.setTitle("Spring menu")
doc.setAuthor("Ada")
doc.setSubject("Food")
log doc.title() doc.author() doc.subject()
```
## Document.setMargin
```osl
doc.setMargin(24)
log doc.margin()
```
## Document.textWidth
```osl
doc.setFontSize(12)
log doc.textWidth("Hello") < doc.textWidth("Hello, world")
```
## Document.image
```osl
import "std:img"

auto logo = img.new(8, 8, {fill: "orange"})
doc.image(logo.encode("png").unwrap(), {x: 40, y: 40, width: 60, height: 60}).unwrap()
```
## Document.imageFile
```osl norun
doc.imageFile("logo.png", {x: 40, y: 40, width: 120, height: 60}).unwrap()
```
