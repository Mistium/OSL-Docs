/* Widgets: parts of pages written as ::name lines in the Markdown. */

import { useMemo, useState } from "preact/hooks";
import type { FunctionComponent } from "preact";
import { Search, CheckCircle2, Circle } from "lucide-preact";
import index from "virtual:docs-index";
import { highlightHTML } from "../lib/highlight";
import type { APIMethod, MemberExample } from "../lib/types";
import { docParts, summary } from "../lib/apidoc";
import { playgroundHref } from "../lib/share";
import { ownerOf, signatureOf } from "../lib/signature";
import { AREAS, LESSONS, PACKAGE_GROUPS, groupColour, packageSlug, INSTALL } from "../nav";
import { useProgress } from "../lib/progress";
import { CopyButton } from "./CodeExample";
import { loadIndex, type Entry } from "./Search";
import { Chain, Positions, Threads } from "./explore";
import { Text, type RenderContext } from "./Blocks";
import { plain } from "../lib/markdown";
import { plainOutput } from "../lib/ansi";
import { styled } from "./OutputText";

type WidgetProps = { ctx: RenderContext; props: Record<string, string> };

function DocText({ doc, name }: { doc: string; name: string }) {
  return (
    <>
      {docParts(doc, name).map((p, n) =>
        p.kind === "code" ? (
          <pre key={n} class="hljs api__code">
            <code dangerouslySetInnerHTML={{ __html: highlightHTML(p.text.trimEnd(), "osl") }} />
          </pre>
        ) : (
          <p key={n} class={p.kind === "errors" ? "api__errors" : undefined}>
            {docInline(p.text)}
          </p>
        ),
      )}
    </>
  );
}

/* Doc comments name parameters and methods plainly; quote what looks like
   code so it reads as code. */
function docInline(text: string) {
  return <Text text={text.replace(/(?<![`\w.])((?:[a-z]\w*\.)*[a-z]\w*\((?:[^()]|\([^()]*\))*\))(?![`\w])/g, "`$1`")} />;
}

const anchor = (owner: string, name: string) => `${owner.replace(/\W/g, "-")}-${name}`;

/* How it's used: written for the member and run when the site was built, or
   the statement that calls it in one of the page's own examples. */
function Usage({ example }: { example: MemberExample }) {
  const { code, output, program, section } = example;
  // A short answer goes beside the line that gives it.
  const width = output ? plainOutput(output).length : 0;
  const beside = output && !code.includes("\n") && !output.includes("\n") && code.length + width < 74;
  return (
    <div class={`api__use${beside ? " api__use--line" : ""}`}>
      <pre class="hljs">
        <code dangerouslySetInnerHTML={{ __html: highlightHTML(code, "osl") }} />
      </pre>
      {output && (
        <pre class="api__output" aria-label="Output">
          {styled(output)}
        </pre>
      )}
      {section ? (
        <a class="api__more" href={`#${section.id}`} title={`From “${section.text}”`}>
          In context
        </a>
      ) : (
        program && (
          <a class="api__more" href={playgroundHref({ "main.osl": program })} title="Open in the playground">
            Open
          </a>
        )
      )}
    </div>
  );
}

function Member({ owner, m, id, example }: { owner: string; m: APIMethod; id: string; example?: MemberExample }) {
  const sig = signatureOf(owner, m);
  return (
    <div class={`api__member${m.deprecated ? " is-deprecated" : ""}`} id={id}>
      <div class="api__sig">
        <a class="api__link" href={`#${id}`} aria-label={`Link to ${owner}.${m.name}`}>
          #
        </a>
        <code class="hljs" dangerouslySetInnerHTML={{ __html: highlightHTML(sig, "osl") }} />
      </div>
      {m.deprecated && (
        <p class="api__deprecated">
          <strong>Deprecated.</strong> {docInline(m.deprecated)}
        </p>
      )}
      {m.doc && (
        <div class="api__doc">
          <DocText doc={m.deprecated ? m.doc.replace(/\n*Deprecated:[\s\S]*$/, "") : m.doc} name={m.name} />
        </div>
      )}
      {example && <Usage example={example} />}
    </div>
  );
}

type Listed = { title: string; id: string; members: { name: string; id: string; about: string }[] };

/* Every member by name, to find one without reading the rest. */
function Glance({ lists }: { lists: Listed[] }) {
  return (
    <nav class="glance" aria-label="Every member">
      {lists.map((list) => (
        <div key={list.id} class="glance__row">
          <a class="glance__title" href={`#${list.id}`}>
            {list.title}
          </a>
          <ul>
            {list.members.map((m) => (
              <li key={m.id}>
                <a href={`#${m.id}`} title={m.about}>
                  {m.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/* ::api — the full API of the page's package, from the compiler. */
const API: FunctionComponent<WidgetProps> = ({ ctx }) => {
  const { api, members = {} } = ctx.page;
  const [filter, setFilter] = useState("");
  if (!api) return null;
  const needle = filter.trim().toLowerCase();
  const match = (name: string, doc = "") => !needle || `${name} ${doc}`.toLowerCase().includes(needle);
  const functions = api.functions.filter((f) => match(`${api.name}.${f.name}`, f.doc));
  const constants = api.constants.filter((c) => match(`${api.name}.${c.name}`, c.doc));
  const types = api.types
    .map((t) => ({ ...t, methods: t.methods.filter((m) => match(`${t.name}.${m.name}`, m.doc)) }))
    .filter((t) => t.methods.length || match(t.name));
  const total = api.functions.length + api.constants.length + api.types.reduce((n, t) => n + t.methods.length, 0);
  const typeId = (name: string) => `type-${name.replace(/\W/g, "-")}`;
  const listed = (list: APIMethod[], idOf: (name: string) => string) =>
    list.map((m) => ({ name: m.name, id: idOf(m.name), about: summary(m.doc, m.name) }));
  const lists: Listed[] = [
    { title: api.name, id: "api-functions", members: listed(functions, (n) => `fn-${n}`) },
    {
      title: "Constants",
      id: "api-constants",
      members: constants.map((c) => ({ name: c.name, id: `const-${c.name}`, about: summary(c.doc, c.name) })),
    },
    ...types.map((t) => ({
      title: t.name.replace(/^.*\./, ""),
      id: typeId(t.name),
      members: listed(t.methods, (n) => anchor(t.name, n)),
    })),
  ].filter((l) => l.members.length);
  return (
    <section class="api" aria-label={`${api.import} reference`}>
      <div class="api__head">
        <p class="api__count">
          All {total} members of <code>{api.import}</code>, from the source of OSL {index.version}.
        </p>
        <label class="search-field api__filter">
          <Search aria-hidden="true" />
          <input
            type="search"
            placeholder={`Filter ${api.name}`}
            value={filter}
            onInput={(e) => setFilter(e.currentTarget.value)}
          />
        </label>
      </div>
      {total > 6 && <Glance lists={lists} />}
      {functions.length > 0 && (
        <>
          <h3 class="api__group" id="api-functions">
            Functions
          </h3>
          {functions.map((f) => (
            <Member key={f.name} owner={api.name} m={f} id={`fn-${f.name}`} example={members[f.name]} />
          ))}
        </>
      )}
      {constants.length > 0 && (
        <>
          <h3 class="api__group" id="api-constants">
            Constants
          </h3>
          {constants.map((c) => (
            <div key={c.name} class="api__member" id={`const-${c.name}`}>
              <div class="api__sig">
                <code
                  class="hljs"
                  dangerouslySetInnerHTML={{ __html: highlightHTML(`${c.type} ${api.name}.${c.name}`, "osl") }}
                />
              </div>
              {c.doc && (
                <div class="api__doc">
                  <DocText doc={c.doc} name={c.name} />
                </div>
              )}
            </div>
          ))}
        </>
      )}
      {types.map((t) => {
        const owner = ownerOf(t.name);
        return (
          <div key={t.name} class="api__type">
            <h3 class="api__group" id={typeId(t.name)}>
              <code>{t.name.includes(".") ? `*${t.name}` : t.name}</code>
            </h3>
            {t.methods.length === 0 && (
              <p class="api__none">A handle with no methods of its own: pass it to the package's functions.</p>
            )}
            {t.methods.map((m) => (
              <Member
                key={m.name}
                owner={owner}
                m={m}
                id={anchor(t.name, m.name)}
                example={members[`${t.name.replace(/^.*\./, "")}.${m.name}`]}
              />
            ))}
          </div>
        );
      })}
      {needle && !functions.length && !constants.length && !types.length && (
        <p class="api__none">
          Nothing in {api.import} matches “{filter}”.
        </p>
      )}
    </section>
  );
};

const describe = (name: string) =>
  index.packages.find((p) => p.import === `std:${name}`)?.description ??
  index.pages[packageSlug(name)]?.description ??
  "";

/* The most members to show under a package they were found in. */
const MOST_FOUND = 8;

/* ::packages — every package, by group: what it's for and what using it looks
   like. Filtering looks through the packages' members too. */
const Packages: FunctionComponent<WidgetProps> = () => {
  const [filter, setFilter] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const needle = filter.trim().toLowerCase();
  const found = useMemo(() => {
    const members = new Map<string, Entry[]>();
    if (needle.length < 2) return members;
    for (const e of entries) {
      if (!e.member || !e.heading?.toLowerCase().includes(needle)) continue;
      members.set(e.slug, [...(members.get(e.slug) ?? []), e]);
    }
    return members;
  }, [entries, needle]);
  const shown = (name: string) =>
    !needle ||
    `${name} ${describe(name)}`.toLowerCase().includes(needle) ||
    found.has(packageSlug(name));
  const groups = PACKAGE_GROUPS.map((g, n) => ({
    ...g,
    colour: groupColour(n),
    packages: g.packages.filter(shown),
  })).filter((g) => g.packages.length);
  return (
    <div class="pkgs">
      <label class="search-field pkgs__filter">
        <Search aria-hidden="true" />
        <input
          type="search"
          aria-label="Find a package or function"
          placeholder="Find a package or function: resize, sqlite…"
          value={filter}
          onFocus={() => void loadIndex().then(setEntries)}
          onInput={(e) => setFilter(e.currentTarget.value)}
        />
      </label>
      {groups.map((g) => (
        <section key={g.slug} class="pkgs__group" id={g.slug} style={{ "--c": g.colour }}>
          <h3 class="pkgs__title">{g.title}</h3>
          <ul class="pkgs__list">
            {g.packages.map((name) => {
              const slug = packageSlug(name);
              const glance = index.pages[slug]?.meta.glance;
              const members = found.get(slug) ?? [];
              return (
                <li key={name} class="pkg">
                  <a class="pkg__link" href={`/${slug}`}>
                    <span class="pkg__name">{name}</span>
                    <span class="pkg__desc">
                      <Text text={describe(name)} />
                    </span>
                    {glance && (
                      <code
                        class="pkg__glance hljs"
                        dangerouslySetInnerHTML={{ __html: highlightHTML(glance, "osl") }}
                      />
                    )}
                  </a>
                  {members.length > 0 && (
                    <p class="pkg__found">
                      {members.slice(0, MOST_FOUND).map((m) => (
                        <a key={m.anchor} href={`/${slug}#${m.anchor}`}>
                          {m.heading}
                        </a>
                      ))}
                      {members.length > MOST_FOUND && <span>and {members.length - MOST_FOUND} more</span>}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {!groups.length && <p>Nothing matches “{filter}”.</p>}
    </div>
  );
};

/* ::lessons — the course, with this reader's progress. */
const Lessons: FunctionComponent<WidgetProps> = () => {
  const progress = useProgress();
  const done = LESSONS.filter((s) => progress.pages[s]).length;
  return (
    <div class="lessons">
      <div class="lessons__progress" aria-label={`${done} of ${LESSONS.length} lessons complete`}>
        <div class="lessons__bar">
          <span style={{ width: `${(done / LESSONS.length) * 100}%` }} />
        </div>
        <span>
          {done} of {LESSONS.length} lessons complete
        </span>
      </div>
      {AREAS[0].sections.map((section) => {
        const pages = section.pages.filter((s) => s !== "learn");
        if (!pages.length) return null;
        return (
          <section key={section.title} class="lessons__section">
            <h2 class="heading">{section.title}</h2>
            <ol class="lessons__list">
              {pages.map((slug) => {
                const page = index.pages[slug];
                const finished = Boolean(progress.pages[slug]);
                return (
                  <li key={slug}>
                    <a class={`lesson${finished ? " is-done" : ""}`} href={`/${slug}`}>
                      <span class="lesson__mark" aria-hidden="true">
                        {finished ? <CheckCircle2 /> : <Circle />}
                      </span>
                      <span class="lesson__text">
                        <span class="lesson__title">{plain(page?.title ?? slug)}</span>
                        {page?.description && (
                          <span class="lesson__desc">
                            <Text text={page.description} />
                          </span>
                        )}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
};

/* ::install — the one-line installer. */
const Install: FunctionComponent<WidgetProps> = () => (
  <div class="install">
    <span class="install__prompt" aria-hidden="true">
      $
    </span>
    <code>{INSTALL}</code>
    <CopyButton text={INSTALL} />
  </div>
);

/* ::pages area=build — cards for an area's pages. */
const AreaPages: FunctionComponent<WidgetProps> = ({ props }) => {
  const area = props.area;
  const found = AREAS.find((a) => a.slug === area);
  const pages = useMemo(() => (found ? found.sections.flatMap((s) => s.pages).filter((s) => s !== found.slug) : []), [area]);
  return (
    <div class="cards">
      {pages.map((slug) => (
        <a key={slug} class="card" href={`/${slug}`}>
          <span class="card__title">{plain(index.pages[slug]?.title ?? slug)}</span>
          <span class="card__text">
            <Text text={index.pages[slug]?.description ?? ""} />
          </span>
        </a>
      ))}
    </div>
  );
};

export const WIDGETS: Record<string, FunctionComponent<WidgetProps>> = {
  api: API,
  packages: Packages,
  lessons: Lessons,
  install: Install,
  pages: AreaPages,
  positions: Positions,
  chain: Chain,
  threads: Threads,
};
