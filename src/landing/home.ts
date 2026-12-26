/* The programs on the home page. Like every example in the docs, they are
   compiled (and the runnable ones run) by scripts/examples.ts, so what the
   page says OSL prints is what it printed. The other languages' output in
   COMPARISONS was copied from running each program shown, with its imports: Python 3.14,
   Node 24, OpenJDK 25 (javac -g), Go 1.27 and g++ 16. */

import { SAMPLES, sample, type Sample } from "./samples.ts";

/* The files in the editor at the top of the page. */
export type Program = {
  file: string;
  sample: Sample;
  /* For one that keeps running, so can't be run here: what it did when it was
     run, copied or captured from the real thing. */
  text?: string;
  window?: "counter" | "bounce";
};

export const PROGRAMS: Program[] = [
  { file: "planets.osl", sample: SAMPLES.planets },
  { file: "words.osl", sample: SAMPLES.cli },
  { file: "orders.osl", sample: SAMPLES.hero },
  { file: "squares.osl", sample: SAMPLES.threads },
  {
    file: "server.osl",
    sample: SAMPLES.server,
    text: `$ curl localhost:8080/hello/ada\n{"greeting":"Hello, ada"}`,
  },
  { file: "counter.osl", sample: SAMPLES.ui, window: "counter" },
  { file: "bounce.osl", sample: SAMPLES.game, window: "bounce" },
];

export type Comparison = {
  id: string;
  language: string;
  /* The colour people know the language by. */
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
    colour: "#3572a5",
    title: "Mistakes are found before anything runs",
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
    colour: "#f1e05a",
    title: "A misspelt field is an error, not NaN",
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
    colour: "#e76f00",
    title: "Nothing is null unless you say so",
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
    colour: "#00add8",
    title: "One character passes an error up",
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
    colour: "#f34b7d",
    title: "Threads can share a number safely",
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

export const HOME: Sample[] = [
  ...PROGRAMS.map((p) => p.sample),
  ...COMPARISONS.map((c) => c.osl),
];
