## fromUnixMicros, DateTime.unixMicros
```osl
auto moment = date.fromUnixMicros(1700000000123456)
log moment.iso()
log moment.unixMicros()
```
## DateTime.unixMillis
```osl
log date.parse("2024-03-15T14:30:00Z").unwrap().unixMillis()
```
## DateTime.since, Duration.minutes, Duration.seconds, Duration.micros
```osl
auto start = date.parse("2024-03-15T14:30:00Z").unwrap()
auto finish = date.parse("2024-03-15T14:32:30Z").unwrap()

auto took = finish.since(start)
log took.minutes() took.seconds() took.micros()
```
## ZonedDateTime.timezone, ZonedDateTime.toDateTime
```osl
auto noon = date.parse("2024-07-01T12:00:00Z").unwrap()
auto tokyo = noon.inTimezone("Asia/Tokyo").unwrap()
log tokyo.timezone()
log tokyo.toDateTime().iso()
```
## Duration.millis
```osl
auto start = date.parse("2024-03-15T14:30:00Z").unwrap()
auto finish = date.parse("2024-03-15T14:30:01.250Z").unwrap()
log finish.since(start).millis()
```
