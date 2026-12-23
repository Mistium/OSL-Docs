```osl setup
import "std:email"

auto mail = email.new({from: "ada@example.com", to: "bob@example.com", subject: "Lunch?"}).unwrap()
```
## Email.setTo, Email.setCc, Email.setBcc
```osl
mail.setTo(["cy@example.com"]).unwrap()
mail.setCc(["dee@example.com"]).unwrap()
mail.setBcc(["boss@example.com"]).unwrap()
log mail.recipients()
```
## Email.cc, Email.body
```osl
mail.addCc("dee@example.com").unwrap()
mail.setBody("Are you free at noon?")
log mail.cc()
log mail.body()
```
## Email.headers
```osl
log mail.headers()["Subject"]
```
## Email.toMap
```osl
auto parts = mail.toMap()
log parts.from parts.to parts.subject
```
## Email.clear, Email.reset
```osl
mail.clear()
log mail.from() mail.to()

mail.reset()
log mail.from() == null
```
## Email.attachFile
```osl
import "std:fs"

fs.writeFile("menu.txt", "soup").unwrap()
mail.attachFile("menu.txt", {name: "today.txt"}).unwrap()
log mail.stringify().contains("today.txt")
```
