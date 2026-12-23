## any
```osl
auto event = schema.object({kind: schema.string(), data: schema.any()})
log event.isValid({kind: "click", data: [3, 4]})
```
## literal
```osl
auto version = schema.literal(2)
log version.isValid(2) version.isValid(3)
```
## Schema.gt, Schema.lt
```osl
auto share = schema.number().gt(0).lt(1)
log share.isValid(0.5) share.isValid(0) share.isValid(1)
```
## Schema.length, Schema.maxLen
```osl
auto code = schema.string().length(6)
auto name = schema.string().maxLen(10)
log code.isValid("4F9A2C") code.isValid("4F9")
log name.isValid("Ada") name.isValid("Ada King, Countess of Lovelace")
```
## Schema.nullable
```osl
auto nickname = schema.string().nullable()
log nickname.isValid("Al") nickname.isValid(null)
```
## Schema.requireAnyValue
```osl
auto contact = schema.object({
  email: schema.string().optional(),
  phone: schema.string().optional()
}).requireAnyValue(["email", "phone"])
log contact.isValid({phone: "555 0100"}) contact.isValid({})
```
