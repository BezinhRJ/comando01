import { Fragment, type ReactNode } from "react";
import { calloutStyles } from "./templates";

function inline(text: string, onLink: (t: string) => void): ReactNode[] {
  const parts: ReactNode[] = [];
  const re = /(!?)\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]|\*\*([^*]+)\*\*/g;
  let last = 0; let i = 0;
  for (const m of text.matchAll(re)) {
    parts.push(text.slice(last, m.index));
    if (m[4]) parts.push(<strong key={i++}>{m[4]}</strong>);
    else parts.push(<button key={i++} type="button" onClick={() => onLink(m[2]!.trim())} className="border-b border-primary/60 text-foreground hover:text-primary">{m[3] ?? m[2]}</button>);
    last = m.index! + m[0].length;
  }
  parts.push(text.slice(last));
  return parts;
}

export function NotePreview({ content, onLink }: { content: string; onLink: (title: string) => void }) {
  const lines = content.split("\n");
  const out: ReactNode[] = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]!;
    const c = /^>\s*\[!(\w+)\]\s*(.*)$/.exec(l);
    if (c) {
      const body: string[] = [];
      while (i + 1 < lines.length && lines[i + 1]!.startsWith(">")) body.push(lines[++i]!.replace(/^>\s?/, ""));
      const s = calloutStyles[c[1]!.toLowerCase()] ?? { label: c[1]!, cls: "border-border bg-secondary" };
      out.push(<div key={i} className={`my-3 border-l-2 p-3 ${s.cls}`}><span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{s.label}{c[2] ? ` · ${c[2]}` : ""}</span>{body.map((b, j) => <p key={j} className="mt-1 text-sm">{inline(b, onLink)}</p>)}</div>);
      continue;
    }
    const h = /^(#{1,4})\s+(.+)/.exec(l);
    if (h) { const sz = ["text-3xl", "text-2xl", "text-xl", "text-lg"][h[1]!.length - 1]; out.push(<p key={i} className={`mt-4 font-display font-extrabold uppercase ${sz}`}>{inline(h[2]!, onLink)}</p>); continue; }
    if (/^[-*]\s/.test(l)) { out.push(<p key={i} className="ml-4 text-sm before:mr-2 before:text-primary before:content-['▪']">{inline(l.slice(2), onLink)}</p>); continue; }
    out.push(l.trim() ? <p key={i} className="my-1 text-sm leading-relaxed">{inline(l, onLink)}</p> : <Fragment key={i}><div className="h-2" /></Fragment>);
  }
  return <div>{out}</div>;
}
