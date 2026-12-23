/* osl-lang.org's front page. What OSL is, a folder of programs to run, the
   reader's own language beside OSL, what's in the standard library, and who
   runs it in production. */

import index from "virtual:docs-index";
import { CopyButton } from "../components/CodeExample";
import { INSTALL, PACKAGE_GROUPS, packageSlug } from "../nav";
import { Compare } from "./Compare";
import { Production } from "./Production";
import { Programs } from "./Programs";

function Top() {
  return (
    <div class="home__top">
      <div>
        <h1>OSL</h1>
        <p class="home__lead">
          A small typed language that compiles to native programs. A script can be one line, and
          the same language does servers, desktop apps and games.
        </p>
      </div>
      <div>
        <div class="install">
          <code>{INSTALL}</code>
          <CopyButton text={INSTALL} label="Copy the install command" />
        </div>
        <p class="home__small">
          macOS and Linux. <a href="/install">Other ways to install</a>, or{" "}
          <a href="/learn">start learning</a>.
        </p>
      </div>
    </div>
  );
}

function Packages() {
  const about = new Map(index.packages.map((p) => [p.import, p.description]));
  const count = PACKAGE_GROUPS.reduce((n, g) => n + g.packages.length, 0);
  return (
    <section aria-labelledby="packages-title">
      <h2 id="packages-title">Packages</h2>
      <p>
        {count} come with OSL, so there's nothing to install. You can also{" "}
        <a href="/learn/go">import any Go package</a>.
      </p>
      <dl class="packages">
        {PACKAGE_GROUPS.map((group) => (
          <div key={group.slug}>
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

export function Landing() {
  return (
    <div class="home">
      <Top />
      <Programs />
      <Compare />
      <Packages />
      <Production />
    </div>
  );
}
