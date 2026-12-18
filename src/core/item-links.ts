// Links to issues and pull requests in a text. Used by the server and the dashboard, so it reads no environment: the caller gives the host.

export type ItemLink = { owner: string; repo: string; kind: "issues" | "pull"; number: number };

/**
 * A whole URL: to whitespace, a quote or angle bracket, a closing bracket it did not open (a Markdown link's), or a comma or semicolon
 * before another URL.
 */
const URL_TEXT = String.raw`https?:\/\/(?:\([^\s()<>"${"`"}]*\)|\[[^\s\[\]<>"${"`"}]*\]|[^\s)\]<>"${"`"},;]|[,;](?!https?:\/\/))+`;

/**
 * The item links of `text` on the GitHub host that the regular-expression fragment `host` matches, in order: URLs whose own host it is,
 * and links written without a scheme. A host in another URL's path, query or fragment is no link.
 */
export function itemLinks(text: string, host: string): ItemLink[] {
  const item = String.raw`${host}\/([\w.-]+)\/([\w.-]+)\/(issues|pull)\/(\d+)`;
  const own = new RegExp(String.raw`^(?:https?:\/\/)?${item}`, "i");
  // URLs come first in the alternation, so one is taken whole before anything inside it can be read as a link of its own.
  const candidates = new RegExp(String.raw`${URL_TEXT}|(?<![\w.\/@=?&#%-])${item}`, "gi");
  return [...text.matchAll(candidates)].flatMap(([s]) => {
    const m = own.exec(s);
    return m ? [{ owner: m[1]!, repo: m[2]!, kind: m[3]!.toLowerCase() as ItemLink["kind"], number: Number(m[4]) }] : [];
  });
}
