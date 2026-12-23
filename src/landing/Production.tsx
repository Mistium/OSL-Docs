/* What three things people use every day run in OSL. Each line count is of the
   OSL alone, without tests, in December 2026. */

const USES = [
  {
    name: "originChats",
    text:
      "The whole chat server is OSL, more than 20,000 lines of it: messages, voice, webhooks " +
      "and plugins.",
  },
  {
    name: "Rotur",
    text:
      "Most of the backend is Go. OSL starts it, serves the API and runs the background jobs, " +
      "calling the Go directly.",
  },
  {
    name: "MistWarp",
    text:
      "More than 30,000 lines look after people's Scratch projects, their history, comments " +
      "and classrooms.",
  },
];

export function Production() {
  return (
    <section aria-labelledby="prod-title">
      <h2 id="prod-title">Used in production</h2>
      <dl class="prod">
        {USES.map((use) => (
          <div key={use.name}>
            <dt>{use.name}</dt>
            <dd>{use.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
