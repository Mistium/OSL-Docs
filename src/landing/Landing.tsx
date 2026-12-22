/* osl-lang.org's front page. A pair of brackets that says what you type, the
   reader's own language beside OSL, five programs to play with, what's in the
   standard library, and where to start.

   One rule holds the colours together: a solid colour is something to play
   with, and black is something to read. */

import index from "virtual:docs-index";
import { CopyButton } from "../components/CodeExample";
import { INSTALL, LESSONS, PACKAGE_GROUPS, SOURCE, packageSlug } from "../nav";
import { Compare } from "./Compare";
import { Talker } from "./Talker";
import { Toys } from "./Toys";

/* rotur-ui's SWATCHES, one to a group of packages, going round. */
const SWATCHES = ["#56c6e8", "#ffc35a", "#74d48f", "#ff8a80", "#8aa2ff", "#c299cf"];

function Hero() {
  return (
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero__inner">
        <h1 id="hero-title">Meet OSL</h1>
        <div class="hero__words">
          <p>
            A small language that does a lot. Write one line or a whole web server, and either way
            you get a fast native program.
          </p>
          <div class="hero__actions">
            <a class="ink-btn ink-btn--lg" href="/learn">
              Start learning
            </a>
            <a class="light-btn light-btn--lg" href="/install">
              Install OSL {index.version}
            </a>
          </div>
        </div>
        <Talker />
      </div>
    </section>
  );
}

function Box() {
  const about = new Map(index.packages.map((p) => [p.import, p.description]));
  const count = PACKAGE_GROUPS.reduce((n, g) => n + g.packages.length, 0);
  return (
    <section class="box" aria-labelledby="box-title">
      <div class="home-heading">
        <h2 id="box-title" class="home-title">
          It's already in there
        </h2>
        <p>
          {count} packages come with the compiler, so there's nothing to choose or install. For
          anything else, <a href="/learn/go">import any Go package</a>.
        </p>
      </div>
      <dl class="box__groups">
        {PACKAGE_GROUPS.map((group, n) => (
          <div key={group.slug} style={{ "--c": SWATCHES[n % SWATCHES.length] }}>
            <dt>{group.title}</dt>
            <dd>
              {group.packages.map((name) => (
                <a key={name} href={`/${packageSlug(name)}`} title={about.get(`std:${name}`)}>
                  {name.replace("encodings/", "")}
                </a>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Start() {
  return (
    <section class="start" aria-labelledby="start-title">
      <h2 id="start-title" class="home-title">
        Your turn
      </h2>
      <ul class="start__ways">
        <li>
          <a href="/learn">Take the course</a>
          <p>{LESSONS.length} short lessons, from your first line to threads and generics.</p>
        </li>
        <li>
          <a href="/build">Build something</a>
          <p>A game, a chat app, a desktop timer. One small step at a time.</p>
        </li>
        <li>
          <a href="/playground">Open the playground</a>
          <p>The whole compiler, in your browser. Nothing to install.</p>
        </li>
      </ul>
      <div class="start__install">
        <div class="install">
          <code>{INSTALL}</code>
          <CopyButton text={INSTALL} label="Copy the install command" />
        </div>
        <p>
          For macOS and Linux. It adds Go if you don't have it, and the programs you build don't
          need either. <a href="/install">More about installing</a>, or{" "}
          <a href={SOURCE} target="_blank" rel="noopener">
            read the source
          </a>
          . It's MIT licensed.
        </p>
      </div>
    </section>
  );
}

export function Landing() {
  return (
    <div class="home">
      <Hero />
      <Compare />
      <Toys />
      <Box />
      <Start />
    </div>
  );
}
