export type ParsedLink = { title: string; alias?: string | undefined; embed: boolean; module?: string | undefined };

const RE = /(!?)\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]/g;

export function parseWikilinks(content: string): ParsedLink[] {
  const out: ParsedLink[] = [];
  const seen = new Set<string>();
  for (const m of content.matchAll(RE)) {
    let title = m[2]!.trim();
    let module: string | undefined;
    const mod = /^(MOD-[A-Z0-9]+)\/(.+)$/.exec(title);
    if (mod) { module = mod[1]; title = mod[2]!.trim(); }
    const key = `${m[1]}|${module ?? ""}|${title.toLowerCase()}`;
    if (seen.has(key) || !title) continue;
    seen.add(key);
    out.push({ title, alias: m[3]?.trim(), embed: m[1] === "!", module });
  }
  return out;
}

export function outline(content: string) {
  return content.split("\n").flatMap((l) => { const m = /^(#{1,4})\s+(.+)/.exec(l); return m ? [{ level: m[1]!.length, text: m[2]! }] : []; });
}

export function wordCount(content: string) { return content.trim() ? content.trim().split(/\s+/).length : 0; }

/** Notes whose title appears as plain text in `content` but isn't linked. */
export function unlinkedMentions(content: string, titles: string[]) {
  const linked = new Set(parseWikilinks(content).map((l) => l.title.toLowerCase()));
  const plain = content.replace(RE, " ").toLowerCase();
  return titles.filter((t) => t.length > 2 && !linked.has(t.toLowerCase()) && plain.includes(t.toLowerCase()));
}

export type SearchQuery = { text: string; materia?: string; tipo?: string; tag?: string; status?: string };
export function parseSearch(q: string): SearchQuery {
  const r: SearchQuery = { text: "" };
  const rest: string[] = [];
  for (const tok of q.split(/\s+/).filter(Boolean)) {
    const m = /^(materia|tipo|tag|status):(.+)$/i.exec(tok);
    if (m) (r as Record<string, string>)[m[1]!.toLowerCase()] = m[2]!.toLowerCase(); else rest.push(tok);
  }
  r.text = rest.join(" ").toLowerCase();
  return r;
}
