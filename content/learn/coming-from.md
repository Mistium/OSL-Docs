---
description: What will surprise you if you already know Python, JavaScript, Java, Go or C++. Five minutes, then you can skim the rest.
---

# Coming from another language

Most of OSL will look familiar. A few things won't work the way your fingers expect, and this page is a list of those. Run each one, and change it to see what the compiler says.

## Blocks are round

A block goes in `( )`, not `{ }` or an indent. Curly brackets are for objects:

```osl
object cup = {drink: "tea", hot: true}
if cup.hot (
  log "careful"
)
```

```output
careful
```

## Counting starts at 1

The first item is `[1]` and the last is `[-1]`. A range includes both ends:

```osl
string[] planets = ["Mercury", "Venus", "Earth"]
log planets[1] planets[-1]
log 1 to 3
```

```output
Mercury Earth
[1,2,3]
```

:::quiz
`string[] days = ["Mon", "Tue", "Wed"]`. What is `days[2]`?

- [ ] `Wed`
- [x] `Tue`
- [ ] An error

The first item is `days[1]`, so the second is `days[2]`.
:::

## Sums run left to right

There's no precedence between `+` and `*`. OSL works from left to right, and warns you when it might matter. Use brackets to say what you mean:

```osl
log 10 + (2 * 3)
log (10 + 2) * 3
```

```output
16
36
```

:::quiz
What does `log 2 + 3 * 4` print?

- [ ] `14`
- [x] `20`

`2 + 3` is worked out first, then multiplied by 4. The compiler warns about the mix, and brackets make the warning go away.
:::

## `/` keeps the fraction

Dividing two whole numbers doesn't round the answer. Putting it in an `int` does: the fraction is dropped, because an `int` has nowhere to keep it.

```osl
log 7 / 2
int half = 7 / 2
log half
```

```output
3.5
3
```

## `==` ignores case

Comparing text with `==` treats capitals and small letters as the same. `===` is exact:

```osl
log "Yes" == "yes"
log "Yes" === "yes"
```

```output
true
false
```

## Join text with `++`

`+` adds numbers, and joins two strings. `++` joins anything as text:

```osl
int cups = 3
log "cups: " ++ cups
```

```output
cups: 3
```

Using `+` for that is an error, not a surprise at run time:

```osl error
log "cups: " + 3
```

## Nothing is null unless you say so

A `string` is always a string. Write `string?` when it might be missing, and the compiler makes you check:

```osl
def greet(string? name) string (
  if name == null return "Hello, stranger"
  return "Hello, " ++ name.toUpper()
)

log greet("ada")
log greet(null)
```

```output
Hello, ADA
Hello, stranger
```

## Failure is a value

Something that can fail gives a [result](errors.md), and `catch` deals with it on the spot:

```osl
import "std:json"

int[] scores = json.parse<int[]>("not json") catch (e) (
  log "couldn't read that: " ++ e.kind
  []
)
log scores.len
```

```output
couldn't read that: ParseError
0
```

## Threads share safely

Once a program has threads, each statement that touches shared data finishes before another thread gets in, so there's no lock to forget:

```osl
int stars = 0

async count() (
  loop 1000 (
    stars++
  )
)

void thread.waitAll([count(), count(), count()])
log stars
```

```output
3000
```

When several statements have to happen together, put them in `atomic ( ... )`. The [concurrency lesson](concurrency.md#sharing-data-is-safe) shows when you need it.

## Words you might reach for

| You'd write | In OSL |
| --- | --- |
| `print(x)`, `console.log(x)` | `log x` |
| `null`, `None`, `nil`, `undefined` | `null`, in a type marked `?` |
| `true && !done`, `a \|\| b` | `true and !done`, `a or b` |
| `x ? a : b`, `a if x else b` | `if x then a else b` |
| `let`, `var`, `:=` | a type (`int n = 1`) or `auto n = 1` |
| `f"{n} cups"`, `${n}` | `` `${n} cups` `` |
| `len(items)`, `items.length` | `items.len` |
| `await job` | `job.wait()` |

Next, [variables](variables.md), at whatever speed suits you.
