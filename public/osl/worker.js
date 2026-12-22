/* Runs the OSL compiler's front end (osl.wasm) off the main thread. Messages
   are {id, op: "check" | "transpile" | "build" | "format" | "tree", files,
   entry} and each gets one reply {id, result} or {id, error}. */

importScripts("wasm_exec.js");

async function fetchWasm() {
  const response = await fetch("osl.wasm.gz");
  if (!response.ok) throw new Error(`couldn't load osl.wasm.gz (${response.status})`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  // A server may have decoded it already; only inflate real gzip data.
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes.buffer;
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).arrayBuffer();
}

const ready = (async () => {
  const go = new Go();
  const { instance } = await WebAssembly.instantiate(await fetchWasm(), go.importObject);
  go.run(instance);
  for (let i = 0; i < 200 && !self.oslReady; i++) await new Promise((r) => setTimeout(r, 10));
  if (!self.oslReady) throw new Error("the compiler didn't start");
  self.postMessage({ ready: true, version: self.oslVersion });
})();
// A rejected start isn't an uncaught error, so the page wouldn't hear of it.
ready.catch((error) => self.postMessage({ failed: String(error && error.message ? error.message : error) }));

self.onmessage = async (event) => {
  const { id, op, files, entry, source } = event.data;
  try {
    await ready;
    let reply;
    if (op === "format") reply = self.oslFormat(source);
    else if (op === "transpile") reply = self.oslTranspile(JSON.stringify({ files, entry }));
    else if (op === "build") reply = self.oslBuild(JSON.stringify({ files, entry }));
    else if (op === "tree") reply = self.oslTree(JSON.stringify({ files, entry }));
    else reply = self.oslCheck(JSON.stringify({ files, entry }));
    self.postMessage({ id, result: JSON.parse(reply) });
  } catch (error) {
    self.postMessage({ id, error: String(error && error.message ? error.message : error) });
  }
};
