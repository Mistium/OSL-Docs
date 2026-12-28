```osl setup
import "std:db"

auto conn = db.open(":memory:").unwrap()
conn.exec("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, age INTEGER)").unwrap()
conn.insert("users", {name: "Ada", age: 36}).unwrap()
conn.insert("users", {name: "Grace", age: 45}).unwrap()
```
## DB.begin, DB.commit, DB.rollback
```osl
conn.begin().unwrap()
conn.exec("DELETE FROM users").unwrap()
conn.rollback().unwrap()
log conn.count("users", "1 = 1").unwrap()

conn.begin().unwrap()
conn.exec("DELETE FROM users WHERE name = ?", "Ada").unwrap()
conn.commit().unwrap()
log conn.count("users", "1 = 1").unwrap()
```
## DB.dropTable
```osl
conn.dropTable("users").unwrap()
log conn.tables().unwrap()
```
## DB.query, Row.toArray, Row.isEmpty
```osl
for row in conn.query("SELECT name, age FROM users ORDER BY age").unwrap() (
  log row.toArray() row.isEmpty()
)
```
```osl setup
import "std:db"

auto conn = db.open(":memory:").unwrap()
auto people = conn.collection("people").unwrap()
people.insertOne({name: "Ada", age: 36, tags: ["maths"]}).unwrap()
people.insertOne({name: "Grace", age: 45, tags: ["navy", "cobol"]}).unwrap()
```
## Collection.deleteOne
```osl
log people.deleteOne({name: "Ada"}).unwrap()
log people.count({}).unwrap()
```
## Collection.drop
```osl
people.drop().unwrap()
log conn.tables().unwrap()
```
## Collection.query, Query.skip
```osl
auto page = people.query().sort("name", "asc").skip(1).limit(10).all().unwrap()
for person in page (
  log person["name"]
)
```
## Collection.replaceOne
```osl
people.replaceOne({name: "Ada"}, {name: "Ada Lovelace"}).unwrap()
auto ada = people.findOne({name: "Ada Lovelace"}).unwrap()
log ada["name"] ada["age"]
```
## Collection.updateMany
```osl
log people.updateMany({}, {active: true}).unwrap()
```
## Query.set, Query.unset, Query.rename
```osl
people.where("name", "=", "Grace").set("rank", "admiral").unset("tags").rename("age", "years").apply().unwrap()
auto grace = people.findOne({name: "Grace"}).unwrap()
log grace["rank"] grace["years"] grace["tags"]
```
## Query.min, Query.max, Query.mul
```osl
people.where("name", "=", "Ada").max("age", 40).apply().unwrap()
people.where("name", "=", "Grace").min("age", 40).mul("age", 2).apply().unwrap()
for person in people.query().sort("name", "asc").all().unwrap() (
  log person["name"] person["age"]
)
```
## Query.pull
```osl
people.where("name", "=", "Grace").pull("tags", "navy").apply().unwrap()
log people.findOne({name: "Grace"}).unwrap()["tags"]
```
## Collection.fields
```osl
log people.fields("name").sort("name", "asc").all().unwrap().map(p -> p["name"])
```
## Query.exists
```osl
log people.where("age", ">", 40).exists().unwrap()
```
## Query.delete
```osl
log people.where("age", "<", 40).delete().unwrap() "removed"
```
```osl setup
import "std:db"

auto conn = db.open(":memory:").unwrap()
conn.exec("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)").unwrap()
```
## DB.transaction, DB.lastInsertID
```osl
// Both rows are saved, or neither is.
conn.transaction(def(*db.DB tx) (
  tx.insert("users", {name: "Ada"}).unwrap()
  tx.insert("users", {name: "Grace"}).unwrap()
)).unwrap()
log conn.count("users", "1 = 1").unwrap() conn.lastInsertID().unwrap()
```
## DB.backup
```osl
import "std:fs"

conn.insert("users", {name: "Ada"}).unwrap()
conn.backup("copy.db").unwrap()

auto copy = db.open("copy.db").unwrap()
log copy.count("users", "name = ?", "Ada").unwrap()
void copy.close()
void fs.remove("copy.db")
```
```osl setup
import "std:db"

auto conn = db.open(":memory:").unwrap()
```
## DB.migrate
```osl
string[] steps = [
  "CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)",
  "ALTER TABLE users ADD COLUMN age INTEGER"
]
log conn.migrate(steps).unwrap() "steps run"
// Nothing is left to do the second time.
log conn.migrate(steps).unwrap() "steps run"
log conn.columns("users").unwrap()
```
## Collection.index
```osl
auto people = conn.collection("people").unwrap()
people.index("email", {unique: true}).unwrap()
people.insertOne({email: "ada@example.com"}).unwrap()
log people.insertOne({email: "ada@example.com"}).isErr()
```
