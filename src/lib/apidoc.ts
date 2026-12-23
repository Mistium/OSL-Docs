/* A package member's doc comment, made to read as a description. Go's begin
   with the name, as "clamp limits value to the range from min to max." does,
   and the reference has just shown the name. */

export type DocPart = { kind: "text" | "code" | "options" | "errors"; text: string };

const upper = (text: string) => text.replace(/^[a-z]/, (c) => c.toUpperCase());

/* "url is the address" reads better as "The address" than "Is the address". */
function withoutName(text: string, name: string): string {
  const lead = text.match(/^(\w+)\s+(is (?=(?:the|a|an|whether|when|how|what|where)\b))?/);
  if (!lead || lead[1].toLowerCase() !== name.toLowerCase()) return text;
  return upper(text.slice(lead[0].length));
}

export function docParts(doc: string, name: string): DocPart[] {
  const paragraphs: DocPart[] = [];
  let open = false;
  for (const line of doc.split("\n")) {
    if (!line.trim()) {
      open = false;
      continue;
    }
    const code = /^(\t| {2,})/.test(line);
    const text = code ? line.replace(/^(\t| {2})/, "") : line.trim();
    const last = paragraphs[paragraphs.length - 1];
    const kind = code ? "code" : "text";
    if (last?.kind === kind && (open || code)) last.text += code ? `\n${text}` : ` ${text}`;
    else paragraphs.push({ kind, text });
    open = true;
  }
  if (paragraphs[0]?.kind === "text") paragraphs[0].text = withoutName(paragraphs[0].text, name);
  // What it can be given, and how it goes wrong, are looked up on their own.
  return paragraphs.flatMap((part) => {
    if (part.kind === "code") return [part];
    return part.text.split(/(?<=[.)])\s+(?=(?:Options?: |Fails (?:with|like) |Throws ))/).map((text): DocPart => {
      const kind = /^Options?: /.test(text) ? "options" : /^(Fails|Throws) /.test(text) ? "errors" : "text";
      return { kind, text };
    });
  });
}

/* The first sentence, for lists. */
export function summary(doc: string, name: string): string {
  const first = docParts(doc, name)[0];
  if (!first || first.kind === "code") return "";
  return first.text.match(/^.*?[.:](?=\s+[A-Z`]|$)/)?.[0].replace(/[.:]$/, "") ?? first.text;
}
