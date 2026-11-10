import { createFileRoute } from "@tanstack/react-router";
import { FilePlus2, FolderPlus, Inbox, Pin, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { IntelBars, MetricStrip, Panel, StatusDot } from "@/components/ops";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { ensureInbox, markStep, NOTE_COLS, onboardingSteps, syncAfterSave, uid, type Folder, type Note } from "@/features/inteligencia/data";
import { NotePreview } from "@/features/inteligencia/note-preview";
import { protocols } from "@/features/inteligencia/templates";
import { outline, parseSearch, unlinkedMentions, wordCount } from "@/features/inteligencia/wikilinks";

export const Route = createFileRoute("/_authenticated/base_/inteligencia")({
  head: () => ({ meta: [{ title: "Central de Inteligência — COMANDO 01" }, { name: "description", content: "Arquivo pessoal de dossiês conectados, protocolos de estudo e captura rápida." }, { property: "og:title", content: "Central de Inteligência — COMANDO 01" }, { property: "og:description", content: "Seu arquivo de inteligência de estudo." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Central,
});

type Tab = "refs" | "mencoes" | "sumario" | "props";
type Backlink = { source_id: string };

function Central() {
  const [userId, setUserId] = useState<string | null>(null);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Note | null>(null);
  const [saving, setSaving] = useState<"ok" | "pending" | "saving">("ok");
  const [mode, setMode] = useState<"edit" | "read">("edit");
  const [tab, setTab] = useState<Tab>("refs");
  const [backlinks, setBacklinks] = useState<Backlink[]>([]);
  const [versions, setVersions] = useState(0);
  const [steps, setSteps] = useState<Record<string, boolean>>({});
  const [searchOpen, setSearchOpen] = useState(false);
  const [protoOpen, setProtoOpen] = useState(false);
  const [ac, setAc] = useState<{ query: string; pos: number } | null>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = useCallback(async () => {
    const id = await uid(); if (!id) return; setUserId(id);
    await ensureInbox(id);
    const [f, n, o] = await Promise.all([
      supabase.from("cv_folders").select("*").eq("user_id", id).order("is_inbox", { ascending: false }).order("position"),
      supabase.from("cv_notes").select(NOTE_COLS).eq("user_id", id).order("updated_at", { ascending: false }),
      supabase.from("cv_onboarding").select("steps").eq("user_id", id).maybeSingle(),
    ]);
    setFolders(f.data ?? []); setNotes((n.data ?? []) as Note[]); setSteps((o.data?.steps as Record<string, boolean>) ?? {});
  }, []);
  useEffect(() => { void load(); const h = () => void load(); window.addEventListener("cv-changed", h); return () => window.removeEventListener("cv-changed", h); }, [load]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearchOpen(true); void markStep("busca"); } };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, []);

  const open = useCallback(async (id: string) => {
    setActiveId(id);
    const n = notes.find((x) => x.id === id) ?? null; setDraft(n); setSaving("ok");
    const [b, v] = await Promise.all([supabase.from("cv_links").select("source_id").eq("target_id", id), supabase.from("cv_versions").select("id", { count: "exact", head: true }).eq("note_id", id)]);
    setBacklinks(b.data ?? []); setVersions(v.count ?? 0);
  }, [notes]);

  const save = useCallback(async (n: Note) => {
    setSaving("saving");
    const { error } = await supabase.from("cv_notes").update({ title: n.title, content: n.content, subject: n.subject, board: n.board, career: n.career, status: n.status, tags: n.tags, pinned: n.pinned, folder_id: n.folder_id }).eq("id", n.id);
    if (error) { toast.error(error.message); setSaving("pending"); return; }
    await syncAfterSave(n, notes);
    setNotes((all) => all.map((x) => (x.id === n.id ? { ...x, ...n } : x))); setVersions((v) => Math.min(30, v + 1)); setSaving("ok");
  }, [notes]);

  const patch = (p: Partial<Note>) => {
    if (!draft) return; const next = { ...draft, ...p }; setDraft(next); setSaving("pending");
    clearTimeout(timer.current); timer.current = setTimeout(() => void save(next), 1000);
  };

  const create = async (content = "", title = "Novo dossiê", folderId?: string) => {
    if (!userId) return;
    const { data, error } = await supabase.from("cv_notes").insert({ user_id: userId, title, content, folder_id: folderId ?? null }).select(NOTE_COLS).single();
    if (error) return toast.error(error.message);
    setNotes((a) => [data as Note, ...a]); setActiveId(data.id); setDraft(data as Note); setBacklinks([]); setVersions(0);
    void markStep("dossie");
  };
  const newFolder = async () => { const name = prompt("Nome do setor"); if (!name || !userId) return; await supabase.from("cv_folders").insert({ user_id: userId, name, position: folders.length }); void load(); };
  const remove = async () => { if (!draft || !confirm(`Excluir o dossiê ${draft.code}?`)) return; await supabase.from("cv_notes").delete().eq("id", draft.id); setDraft(null); setActiveId(null); void load(); };
  const followLink = (title: string) => { const t = notes.find((n) => n.title.toLowerCase() === title.toLowerCase()); if (t) void open(t.id); else void create("", title); };

  const onType = (v: string) => {
    patch({ content: v });
    const pos = ta.current?.selectionStart ?? v.length; const before = v.slice(0, pos);
    const m = /\[\[([^\]\n]*)$/.exec(before); setAc(m ? { query: m[1]!.toLowerCase(), pos } : null);
  };
  const pickAc = (title: string) => {
    if (!draft || !ac) return; const v = draft.content; const start = v.lastIndexOf("[[", ac.pos);
    patch({ content: `${v.slice(0, start)}[[${title}]]${v.slice(ac.pos)}` }); setAc(null); ta.current?.focus();
  };

  const titles = useMemo(() => notes.filter((n) => n.id !== activeId).map((n) => n.title), [notes, activeId]);
  const mentions = draft ? unlinkedMentions(draft.content, titles) : [];
  const done = onboardingSteps.filter((s) => steps[s.key]).length;
  const pinned = notes.filter((n) => n.pinned);

  const Item = ({ n }: { n: Note }) => (
    <button onClick={() => void open(n.id)} className={`flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm hover:bg-accent ${activeId === n.id ? "border-l-2 border-primary bg-accent" : ""}`}>
      <span className="font-mono text-[9px] text-subtle">{n.code}</span><span className="truncate">{n.title}</span>
    </button>
  );

  return (
    <AppShell title="Central de Inteligência" code="C01 // INTEL-ARQ">
      <MetricStrip items={[{ label: "Dossiês", value: String(notes.length) }, { label: "Setores", value: String(folders.length) }, { label: "Fixados", value: String(pinned.length) }, { label: "Treinamento", value: `${done}/${onboardingSteps.length}` }]} />

      <div className="mt-5 grid gap-4 lg:grid-cols-[240px_1fr_280px]">
        {/* Explorador */}
        <Panel code="ARQ // 01" title="Meu arquivo">
          <div className="mb-3 flex gap-1">
            <Button size="sm" className="flex-1" onClick={() => void create()}><FilePlus2 className="size-3.5" />Dossiê</Button>
            <Button size="sm" variant="outline" aria-label="Novo setor" onClick={() => void newFolder()}><FolderPlus className="size-3.5" /></Button>
            <Button size="sm" variant="outline" aria-label="Buscar" onClick={() => { setSearchOpen(true); void markStep("busca"); }}><Search className="size-3.5" /></Button>
          </div>
          {pinned.length > 0 && <><span className="label-ops">Fixados</span><div className="mb-3 mt-1">{pinned.map((n) => <Item key={n.id} n={n} />)}</div></>}
          {folders.map((f) => (
            <div key={f.id} className="mb-3">
              <span className="label-ops flex items-center gap-1">{f.is_inbox && <Inbox className="size-3" />}{f.name}</span>
              <div className="mt-1">{notes.filter((n) => n.folder_id === f.id).map((n) => <Item key={n.id} n={n} />)}</div>
            </div>
          ))}
          <span className="label-ops">Sem setor</span>
          <div className="mt-1">{notes.filter((n) => !n.folder_id).map((n) => <Item key={n.id} n={n} />)}</div>
          <div className="mt-4 border-t border-border pt-3"><span className="label-ops">Módulos oficiais</span><p className="mt-1 text-xs text-subtle">Nenhum módulo liberado ainda.</p></div>
        </Panel>

        {/* Editor */}
        <Panel code={draft ? `DOSSIÊ // ${draft.code}` : "EDITOR"} title={draft ? undefined : "Central de Inteligência"}>
          {!draft ? (
            <div>
              <p className="text-sm text-muted-foreground">Crie dossiês, conecte-os com <span className="font-mono text-foreground">[[Título]]</span> e monte seu arquivo de inteligência. Atalhos: <span className="font-mono">Alt+N</span> captura rápida · <span className="font-mono">Ctrl+K</span> busca.</p>
              <div className="mt-6"><span className="label-ops">Treinamento inicial</span>
                <div className="mt-3"><IntelBars items={[{ subject: "Progresso", value: Math.round((done / onboardingSteps.length) * 100), level: done === onboardingSteps.length ? "BOM" : done >= 3 ? "ESTÁVEL" : "ATENÇÃO" } as never]} /></div>
                <ul className="mt-4 space-y-2">{onboardingSteps.map((s) => <li key={s.key} className="flex items-center gap-2 text-sm"><span className={`size-2 ${steps[s.key] ? "bg-success" : "border border-border"}`} />{s.label}</li>)}</ul>
                {done === onboardingSteps.length && <p className="mt-4 border-l-2 border-success bg-success/5 p-3 font-display text-lg font-extrabold uppercase">Honraria desbloqueada · Operador Ativo</p>}
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground"><StatusDot tone={saving === "ok" ? "success" : saving === "saving" ? "primary" : "muted"} />{saving === "ok" ? "Salvo" : saving === "saving" ? "Salvando" : "Alterado"}</span>
                <div className="ml-auto flex gap-1">
                  <Button size="sm" variant={mode === "edit" ? "default" : "outline"} onClick={() => setMode("edit")}>Editar</Button>
                  <Button size="sm" variant={mode === "read" ? "default" : "outline"} onClick={() => setMode("read")}>Leitura</Button>
                  <Button size="sm" variant="outline" onClick={() => setProtoOpen(true)}>Protocolo</Button>
                  <Button size="sm" variant="outline" aria-label="Fixar" onClick={() => patch({ pinned: !draft.pinned })}><Pin className={`size-3.5 ${draft.pinned ? "text-primary" : ""}`} /></Button>
                  <Button size="sm" variant="outline" aria-label="Excluir" onClick={() => void remove()}><Trash2 className="size-3.5" /></Button>
                </div>
              </div>
              <input value={draft.title} onChange={(e) => patch({ title: e.target.value })} className="w-full bg-transparent font-display text-3xl font-black uppercase outline-none" />
              <div className="relative mt-3">
                {mode === "edit" ? (
                  <textarea ref={ta} value={draft.content} onChange={(e) => onType(e.target.value)} rows={22} placeholder="Escreva em Markdown. Use [[ para conectar dossiês e > [!sumula] para callouts." className="w-full resize-y border border-border bg-background p-3 font-mono text-sm leading-relaxed outline-none focus:border-primary/60" />
                ) : <div className="min-h-[400px] border border-border p-4"><NotePreview content={draft.content} onLink={followLink} /></div>}
                {ac && mode === "edit" && (
                  <div className="absolute left-3 top-3 z-10 w-72 border border-border bg-card shadow-xl">
                    <span className="label-ops block px-2 pt-2">Conectar dossiê</span>
                    {titles.filter((t) => t.toLowerCase().includes(ac.query)).slice(0, 6).map((t) => <button key={t} onMouseDown={(e) => { e.preventDefault(); pickAc(t); }} className="block w-full px-2 py-1.5 text-left text-sm hover:bg-accent">{t}</button>)}
                    {ac.query && <button onMouseDown={(e) => { e.preventDefault(); pickAc(ac.query); }} className="block w-full px-2 py-1.5 text-left text-xs text-muted-foreground hover:bg-accent">+ Criar link “{ac.query}”</button>}
                  </div>
                )}
              </div>
              <div className="mt-3"><MetricStrip items={[{ label: "Referências", value: String(backlinks.length) }, { label: "Links de saída", value: String((draft.content.match(/\[\[/g) ?? []).length) }, { label: "Palavras", value: String(wordCount(draft.content)) }, { label: "Revisões", value: String(versions) }]} /></div>
            </div>
          )}
        </Panel>

        {/* Painel lateral */}
        <Panel code="TÁTICO // 03" title="Painel">
          <div className="mb-3 grid grid-cols-4 border border-border">
            {([["refs", "Refs"], ["mencoes", "Menções"], ["sumario", "Sumário"], ["props", "Props"]] as const).map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`py-1.5 font-mono text-[9px] uppercase tracking-widest ${tab === k ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"}`}>{l}</button>)}
          </div>
          {!draft ? <p className="text-xs text-subtle">Abra um dossiê.</p> : tab === "refs" ? (
            backlinks.length ? backlinks.map((b) => { const n = notes.find((x) => x.id === b.source_id); return n ? <Item key={b.source_id} n={n} /> : null; }) : <p className="text-xs text-subtle">Nenhum dossiê aponta para este ainda.</p>
          ) : tab === "mencoes" ? (
            mentions.length ? mentions.map((t) => <div key={t} className="flex items-center justify-between py-1 text-sm"><span>{t}</span><button className="label-ops hover:text-primary" onClick={() => patch({ content: draft.content.replace(new RegExp(`(?<!\\[\\[)\\b${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"), `[[${t}]]`) })}>Vincular</button></div>) : <p className="text-xs text-subtle">Sem menções soltas.</p>
          ) : tab === "sumario" ? (
            outline(draft.content).map((h, i) => <p key={i} style={{ paddingLeft: (h.level - 1) * 10 }} className="py-0.5 text-sm">{h.text}</p>)
          ) : (
            <div className="space-y-2">
              {([["subject", "Matéria"], ["board", "Banca"], ["career", "Cargo"]] as const).map(([k, l]) => <label key={k} className="block"><span className="label-ops">{l}</span><Input value={draft[k] ?? ""} onChange={(e) => patch({ [k]: e.target.value })} /></label>)}
              <label className="block"><span className="label-ops">Status</span><select value={draft.status} onChange={(e) => patch({ status: e.target.value })} className="h-9 w-full border border-border bg-background px-2 text-sm"><option value="rascunho">Rascunho</option><option value="revisao">Em revisão</option><option value="consolidado">Consolidado</option></select></label>
              <label className="block"><span className="label-ops">Tags (vírgula)</span><Input value={draft.tags.join(", ")} onChange={(e) => patch({ tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean) })} /></label>
              <label className="block"><span className="label-ops">Setor</span><select value={draft.folder_id ?? ""} onChange={(e) => patch({ folder_id: e.target.value || null })} className="h-9 w-full border border-border bg-background px-2 text-sm"><option value="">Sem setor</option>{folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
            </div>
          )}
        </Panel>
      </div>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} notes={notes} onPick={(id) => { setSearchOpen(false); void open(id); }} />
      <Dialog open={protoOpen} onOpenChange={setProtoOpen}><DialogContent>
        <DialogHeader><span className="label-ops">C01 // PROTOCOLOS</span><DialogTitle className="font-display text-2xl uppercase">Inserir protocolo</DialogTitle></DialogHeader>
        <div className="grid gap-2">{protocols.map((p) => <button key={p.name} onClick={() => { if (draft) patch({ content: (draft.content ? draft.content + "\n\n" : "") + p.content() }); setProtoOpen(false); void markStep("protocolo"); }} className="border border-border p-3 text-left font-display text-lg font-bold uppercase hover:border-primary">{p.name}</button>)}</div>
      </DialogContent></Dialog>
    </AppShell>
  );
}

function SearchDialog({ open, onOpenChange, notes, onPick }: { open: boolean; onOpenChange: (o: boolean) => void; notes: Note[]; onPick: (id: string) => void }) {
  const [q, setQ] = useState("");
  const s = parseSearch(q);
  const results = notes.filter((n) => (!s.text || `${n.title} ${n.content}`.toLowerCase().includes(s.text)) && (!s.materia || (n.subject ?? "").toLowerCase().includes(s.materia)) && (!s.status || n.status.includes(s.status)) && (!s.tag || n.tags.some((t) => t.toLowerCase() === s.tag)) && (!s.tipo || n.content.toLowerCase().includes(`[!${s.tipo}]`))).slice(0, 12);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}><DialogContent>
      <DialogHeader><span className="label-ops">C01 // BUSCA</span><DialogTitle className="font-display text-2xl uppercase">Buscar no arquivo</DialogTitle></DialogHeader>
      <Input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="dolo materia:penal tag:stf status:revisao tipo:sumula" />
      <div className="max-h-80 overflow-auto">{results.map((n) => <button key={n.id} onClick={() => onPick(n.id)} className="flex w-full gap-2 px-2 py-2 text-left text-sm hover:bg-accent"><span className="font-mono text-[10px] text-subtle">{n.code}</span>{n.title}</button>)}{!results.length && <p className="p-2 text-xs text-subtle">Nada encontrado.</p>}</div>
    </DialogContent></Dialog>
  );
}
