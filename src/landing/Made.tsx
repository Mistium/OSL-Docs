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

export function Made() {
  return (
    <section class="made" aria-labelledby="made-title">
      <h2 id="made-title" class="home-title">
        Made with OSL
      </h2>
      <article class="made__place">
        <img
          src={canvas}
          width={1425}
          height={534}
          loading="lazy"
          alt="Pixel drawings on a white canvas: a purple M, three small animals sitting in the dark, a forest, a round face with no mouth, and the word Hi!"
        />
        <h3>place</h3>
        <div>
          <p>
            A shared canvas. Anyone with a Rotur account can paint on it, and everyone else sees it
            happen. This is a corner of it in December 2026. The whole server is about 1,400 lines
            of OSL.
          </p>
          <p class="made__links">
            <a href="https://place.rotur.dev">Look at it now</a>
            <a href={`${GIT}/rotur/place`}>Read the code</a>
          </p>
        </div>
      </article>
      <article class="made__scratch">
        <img
          src={scratch}
          width={960}
          height={720}
          loading="lazy"
          alt="A Scratch project running in oscratchl: small drones finding their way around a blue wall to a green marker"
        />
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
      </article>
      <article class="made__games">
        <h3>roturGames</h3>
        <p>
          Chess, Ludo and seven more board games to play with friends. An OSL server checks every
          move. This is how it finds where a piece would land:
        </p>
        <pre class="hljs" tabIndex={0} aria-label="Part of chess.osl">
          <code dangerouslySetInnerHTML={{ __html: highlightHTML(KNIGHT, "osl") }} />
        </pre>
        <p class="made__links">
          <a href="https://games.rotur.dev">Play something</a>
          <a href={CHESS}>Read the rest of the chess</a>
        </p>
      </article>
      <p class="made__more">
        OSL also runs the <a href={`${GIT}/originChats/server`}>originChats server</a>,{" "}
        <a href="https://github.com/MistWarp/api">MistWarp's API</a>,{" "}
        <a href={`${GIT}/rotur/mail`}>roturMail</a>, <a href={`${GIT}/rotur/beam`}>beam</a> for
        sending files between devices, and <a href={`${GIT}/rotur/reel`}>reel</a> for watching
        videos together.
      </p>
    </section>
  );
}
