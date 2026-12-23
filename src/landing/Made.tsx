/* "Made with OSL": things people use whose code is public. The pictures are
   of the real thing, and the chess is copied from the file it links to. (The
   branch, since the forge asks for a sign-in to show a single commit.) */

import { highlightHTML } from "../lib/highlight";
import canvas from "./made/place.png";
import scratch from "./made/oscratchl.webp";

const GIT = "https://git.rotur.dev";
const CHESS = `${GIT}/rotur/games/src/branch/main/server/src/engine/chess.osl`;

const KNIGHT = `// The square df files and dr ranks away, or -1 off the board.
def chessStep(int sq, int df, int dr) int (
  int file = (sq % 8) + df
  int rank = chessRank(sq) + dr
  if file < 0 or file > 7 or rank < 0 or rank > 7 return -1
  return (rank * 8) + file
)`;

/* The rest, with where to see each one and where its OSL is. */
const MORE = [
  {
    name: "originChats server",
    href: "https://originchats.com",
    text: "Carries the messages in originChats. It's more than 20,000 lines of OSL.",
    code: `${GIT}/originChats/server`,
  },
  {
    name: "MistWarp API",
    href: "https://mistwarp.org",
    text: "Keeps the projects and accounts for MistWarp, a Scratch editor.",
    code: "https://github.com/MistWarp/api",
  },
  {
    name: "roturMail",
    href: "https://mail.rotur.dev",
    text: "Mail for anyone with a Rotur account.",
    code: `${GIT}/rotur/mail`,
  },
  {
    name: "beam",
    href: "https://beam.rotur.dev",
    text: "Sends files straight from one of your devices to another.",
    code: `${GIT}/rotur/beam`,
  },
  {
    name: "reel",
    href: "https://reel.rotur.dev",
    text: "Plays a video in sync for everyone in the room.",
    code: `${GIT}/rotur/reel`,
  },
];

export function Made() {
  return (
    <section class="made" aria-labelledby="made-title">
      <h2 id="made-title" class="home-title">
        Made with OSL
      </h2>
      <article class="made__row">
        <div>
          <h3>place</h3>
          <p>
            A shared canvas. Anyone with a Rotur account can paint on it, and everyone else sees it
            happen. This is part of it in December 2026. The whole server is about 1,400 lines of
            OSL.
          </p>
          <p class="made__links">
            <a href="https://place.rotur.dev">Look at it now</a>
            <a href={`${GIT}/rotur/place`}>Read the code</a>
          </p>
        </div>
        <img
          class="made__pixels"
          src={canvas}
          width={978}
          height={534}
          loading="lazy"
          alt="Pixel drawings on a white canvas: a purple M, three small animals sitting in the dark, a figure in a forest, and the word Hi!"
        />
      </article>
      <article class="made__row">
        <div>
          <h3>oscratchl</h3>
          <p>
            Runs Scratch projects as desktop programs. This one is{" "}
            <a href="https://scratch.mit.edu/projects/621621130">Flow field pathfinding</a> by
            ThatHammerkind, shared under{" "}
            <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>.
          </p>
          <p class="made__links">
            <a href={`${GIT}/Mist/oscratchl`}>Read the code</a>
          </p>
        </div>
        <img
          src={scratch}
          width={960}
          height={524}
          loading="lazy"
          alt="A Scratch project running in oscratchl: small drones finding their way around a blue wall to a green marker"
        />
      </article>
      <article class="made__row">
        <div>
          <h3>roturGames</h3>
          <p>
            Chess, Ludo and seven more board games to play with friends. An OSL server checks every
            move, and this is how it finds where a chess piece would land.
          </p>
          <p class="made__links">
            <a href="https://games.rotur.dev">Play something</a>
            <a href={CHESS}>Read the code</a>
          </p>
        </div>
        <pre class="hljs" tabIndex={0} aria-label="Part of chess.osl">
          <code dangerouslySetInnerHTML={{ __html: highlightHTML(KNIGHT, "osl") }} />
        </pre>
      </article>
      <ul class="made__more">
        {MORE.map((it) => (
          <li key={it.name}>
            <h3>
              <a href={it.href}>{it.name}</a>
            </h3>
            <div>
              <p>{it.text}</p>
              <a href={it.code} aria-label={`Read the code of ${it.name}`}>
                Code
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
