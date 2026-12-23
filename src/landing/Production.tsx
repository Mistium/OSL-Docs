/* "OSL in production": what three things people use every day run in OSL. Each
   line count is of the OSL alone, without tests, in December 2026. */

import { groupColour } from "../nav";

const USES = [
  {
    name: "originChats",
    how: "Every message goes through OSL.",
    text:
      "originChats is a chat app where a community can run its own server. That server is OSL " +
      "from top to bottom, more than 20,000 lines of it, and it handles the messages, voice, " +
      "webhooks and plugins.",
  },
  {
    name: "Rotur",
    how: "OSL and Go, in one program.",
    text:
      "Rotur is the account people use on both of the others. Most of its backend is Go, and OSL " +
      "holds it together: it starts everything, serves the API and runs the background jobs, " +
      "calling the Go directly.",
  },
  {
    name: "MistWarp",
    how: "30,000 lines behind a Scratch editor.",
    text:
      "People make and share Scratch projects on MistWarp. OSL looks after the projects and " +
      "their history, the comments and the classrooms. The web server, database, cloud storage " +
      "and WebSockets it's built on all come with the language.",
  },
];

export function Production() {
  return (
    <section class="prod" aria-labelledby="prod-title">
      <h2 id="prod-title" class="home-title">
        OSL in production
      </h2>
      {USES.map((use, n) => (
        <article key={use.name} class="prod__use" style={{ "--c": groupColour(n) }}>
          <h3>{use.name}</h3>
          <div>
            <p class="prod__how">{use.how}</p>
            <p>{use.text}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
