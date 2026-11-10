import { describe, expect, it } from "vitest";
import { parseSearch, parseWikilinks, unlinkedMentions } from "./wikilinks";

describe("wikilinks", () => {
  it("parses links, aliases, embeds and module links", () => {
    const r = parseWikilinks("Ver [[Dolo]] e [[Culpa|culposo]], ![[Súmula 7]] e [[MOD-PEN/Tentativa]]");
    expect(r).toEqual([
      { title: "Dolo", alias: undefined, embed: false, module: undefined },
      { title: "Culpa", alias: "culposo", embed: false, module: undefined },
      { title: "Súmula 7", alias: undefined, embed: true, module: undefined },
      { title: "Tentativa", alias: undefined, embed: false, module: "MOD-PEN" },
    ]);
  });
  it("finds unlinked mentions only", () => {
    expect(unlinkedMentions("o dolo e [[Culpa]] e culpa", ["Dolo", "Culpa"])).toEqual(["Dolo"]);
  });
  it("parses search operators", () => {
    expect(parseSearch("materia:penal tag:stf dolo eventual")).toEqual({ text: "dolo eventual", materia: "penal", tag: "stf" });
  });
});
