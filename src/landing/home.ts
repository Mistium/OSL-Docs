/* The programs on the home page. Like every example in the docs, they are
   compiled (and the runnable ones run) by scripts/examples.ts, so what the
   page says OSL prints is what it printed. The other languages' output in
   COMPARISONS was copied from running each program shown, with its imports: Python 3.14,
   Node 24, OpenJDK 25 (javac -g), Go 1.27 and g++ 16. */

import { sample, type Sample } from "./samples";

/* What the brackets in the hero can say. Each is one line. */
export const LINES: { label: string; sample: Sample }[] = [
  { label: "Say hello", sample: sample("Hello", `log "Hello, world"`) },
  { label: "Sing", sample: sample("Batman", `log "na" * 8 ++ " batman"`) },
  { label: "Add up 1 to 100", sample: sample("Sum", `log (1 to 100).sum()`) },
  { label: "Try speaking Python", sample: sample("Python", `print("Hello")`, "error") },
];

export type Comparison = {
  id: string;
  language: string;
  colour: string;
  title: string;
  text: string;
  code: string;
  output: string;
  /* Said under the output, when the output alone doesn't show the catch. */
  note?: string;
  osl: Sample;
};

export const COMPARISONS: Comparison[] = [
  {
    id: "python",
    language: "Python",
    colour: "#ffc35a",
    title: "Find the mistake before anyone else does",
    text:
      "Python runs until it reaches the bad line, so the order has already gone through. OSL " +
      "checks the whole file first, and a program with a mistake in it never starts.",
    code: `def receipt(item, qty, price):
    return item + " x" + qty + ": " + price

print("Order received")
print(receipt("tea", 2, 3.5))`,
    output: `Order received
TypeError: can only concatenate str (not "int") to str`,
    osl: sample(
      "Mixed up types",
      `def receipt(string item, int qty, number price) string (
  return item + " x" + qty + ": " + price
)

log "Order received"
log receipt("tea", 2, 3.5)`,
      "error",
    ),
  },
  {
    id: "javascript",
    language: "JavaScript",
    colour: "#74d48f",
    title: "A typo is an error, not a NaN",
    text:
      "JavaScript reads a field that isn't there and carries on with nothing. OSL knows what a " +
      "User has in it, and has a good guess at what you meant.",
    code: `const user = { name: "Ada", age: 36 };

const nextYear = user.agee + 1;
console.log(\`Turning \${nextYear}\`);`,
    output: "Turning NaN",
    osl: sample(
      "A typo",
      `struct User (
  string name
  int age
)

auto user = User{name: "Ada", age: 36}
int nextYear = user.agee + 1
log \`Turning \${nextYear}\``,
      "error",
    ),
  },
  {
    id: "java",
    language: "Java",
    colour: "#ff8a80",
    title: "No surprise nulls",
    text:
      "Any String in Java might turn out to be null, and you find out when it crashes. In OSL " +
      "only a type with a ? can be null, and it won't compile until you've said what happens then.",
    code: `String nickname(String name) {
    return name.equals("Ada") ? "Countess" : null;
}

void main() {
    String bob = nickname("Bob");
    IO.println(bob.toUpperCase());
}`,
    output: `Exception in thread "main" java.lang.NullPointerException:
Cannot invoke "String.toUpperCase()" because "bob" is null`,
    osl: sample(
      "A surprise null",
      `def nickname(string name) string? (
  if name == "Ada" return "Countess"
  return null
)

string bob = nickname("Bob")
log bob.toUpper()`,
      "error",
    ),
  },
  {
    id: "go",
    language: "Go",
    colour: "#56c6e8",
    title: "Pass an error up with one character",
    text:
      "OSL compiles to Go and can import any Go package, so you keep the parts you like. A ! " +
      "after a call hands its error to whoever called you.",
    code: `func best(text string) (int, error) {
    var scores []int
    err := json.Unmarshal([]byte(text), &scores)
    if err != nil {
        return 0, err
    }
    return slices.Max(scores), nil
}

func main() {
    fmt.Println(best("[3, 9, 4]"))
}`,
    output: "9 <nil>",
    note: "The package line and three imports are left out here.",
    osl: sample(
      "Passing an error up",
      `import "std:json"

def best(string text) result<int, error> (
  int[] scores = json.parse<int[]>(text)!
  return result.ok(scores.max())
)

log best("[3, 9, 4]").unwrap()`,
    ),
  },
  {
    id: "cpp",
    language: "C++",
    colour: "#8aa2ff",
    title: "Threads that don't lose count",
    text:
      "Four threads each add 100,000 to the same number. C++ needs a lock or an atomic to get " +
      "that right. In OSL each statement on shared data finishes before another thread gets in.",
    code: `int stars = 0;

int main() {
    std::vector<std::thread> crew;
    for (int i = 0; i < 4; i++)
        crew.emplace_back([] {
            for (int n = 0; n < 100000; n++) stars++;
        });
    for (auto& t : crew) t.join();
    std::cout << stars << "\\n";
}`,
    output: "331911",
    note:
      "That was one run of a plain g++ build, and the next gives another number. (Three " +
      "#includes are left out here.)",
    osl: sample(
      "Counting with threads",
      `import "std:thread"

int stars = 0

async count() (
  loop 100000 (
    stars++
  )
)

void thread.waitAll([count(), count(), count(), count()])
log stars`,
    ),
  },
];

/* The programs behind the toys in Toys.tsx. Each toy copies what its program
   does, so change them together. */
export const TOYS = {
  game: sample(
    "Keep the ball up",
    `import "std:raylib"

raylib.initWindow(640, 360, "Boing", {fps: 60}).unwrap()

number y = 60
number speed = 0

while !raylib.windowShouldClose() (
  if raylib.isMousePressed("left") (
    speed = -9
  )
  speed += 0.4
  y += speed
  if y > 320 (
    y = 320
    speed *= -0.8
  )
  raylib.draw(def() -> (
    raylib.clear("#ffc35a")
    raylib.circle({x: 320, y: y}, 40, "#1b1120")
  ))
)
raylib.closeWindow()`,
    "norun",
  ),
  counter: sample(
    "A desktop app",
    `import "std:ui"
import "std:window"

class Counter (
  int count = 0

  def add() (
    self.count++
  )

  def view() ui.node (
    return <column gap=12 pad=24 align=center>
      <text size=28 weight=bold>\${self.count}</text>
      <button on:click=self.add>Add one</button>
    </column>
  )
)

*window.Window win = window.create({title: "Counter"}).unwrap()
win.show(def() -> Counter())
window.run()`,
    "norun",
  ),
  server: sample(
    "A web server",
    `import "std:serve"

*serve.Router app = serve.new()

app.get("/hello/:name", def(*serve.Context c) -> (
  c.json(200, {greeting: "Hello, " ++ c.param("name")})
))

app.run(":8080").unwrap()`,
    "norun",
  ),
  bot: sample(
    "A chat bot",
    `import "std:originchats"
import "std:env"

*originchats.client bot = originchats.new(
  "wss://chats.mistium.com",
  {token: env.get("ROTUR_TOKEN")}
)

bot.command("!roll", def(*originchats.message msg) -> (
  msg.reply("You rolled " ++ random(1, 6)).unwrap()
))

bot.run().unwrap()`,
    "norun",
  ),
  words: sample(
    "Counting words",
    `string text = "the cat saw the dog and the dog saw the cat"

string[int] counts = {}
for word in text.split(" ") (
  counts[word] += 1
)

string[] words = counts.getKeys().sort().sortBy(w -> -counts[w])
for word in words.left(4) (
  log word.padEnd(" ", 5) ++ ("#" * counts[word])
)`,
  ),
};

export const HOME: Sample[] = [
  ...LINES.map((l) => l.sample),
  ...COMPARISONS.map((c) => c.osl),
  ...Object.values(TOYS),
];
