## charCount
```osl
log regex.charCount("a b c", true) regex.charCount("a b c", false)
```
## isBase64
```osl
log regex.isBase64("aGVsbG8=") regex.isBase64("hello!")
```
## isValid
```osl
log regex.isValid("[a-z]+") regex.isValid("[a-z")
```
## isValidPhone
```osl
log regex.isValidPhone("+44 20 7946 0958") regex.isValidPhone("12345")
```
## Pattern.findFirst, Pattern.split, Pattern.replaceFunc
```osl
auto digits = regex.compile("[0-9]+").unwrap()
log digits.findFirst("room 12, floor 3")
log digits.split("a1b22c")
log digits.replaceFunc("2 and 10", def(string found) string -> (found.as<int> * 2).toStr())
```
