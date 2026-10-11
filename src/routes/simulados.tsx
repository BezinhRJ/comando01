import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CoverButton } from "@/components/cover-button";
import { supabase } from "@/integrations/supabase/client";
import { coverUrls } from "@/lib/covers";
import { DemoTag, DossierCard } from "@/components/ops";
import { PublicHeader } from "@/components/public-header";
import { simulations } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/simulados")({ head: () => ({ meta: [{ title: "Operações simuladas — COMANDO 01" }, { name: "description", content: "Simulados para PF, PRF, Polícia Civil e Polícia Penal. Treine como será cobrado." }, { property: "og:title", content: "Operações simuladas — COMANDO 01" }, { property: "og:description", content: "Treine como será cobrado, com debriefing objetivo." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: Page });

const filters = ["Todos", "PF", "PRF", "Polícia Civil", "Polícia Penal", "Pré-edital", "Pós-edital", "Concluídos", "Favoritos"] as const;
type F = (typeof filters)[number];
const match = (f: F, s: (typeof simulations)[number]) =>
  f === "Todos" ? true : f === "PF" ? s.short === "PF" : f === "PRF" ? s.short === "PRF" : f === "Polícia Civil" ? s.short === "PC" : f === "Polícia Penal" ? s.short === "PP" : f === "Concluídos" ? s.status === "done" : f === "Favoritos" ? false : s.phase === f;

function Page() {
  const [q, setQ] = useState(""); const [f, setF] = useState<F>("Todos");
  const [covers, setCovers] = useState<Record<string, string>>({}); const [isStaff, setIsStaff] = useState(false);
  const loadCovers = async () => { const { data } = await supabase.from("simulation_covers").select("simulation_key,cover_path"); const urls = await coverUrls((data ?? []).map((r) => r.cover_path)); setCovers(Object.fromEntries((data ?? []).map((r) => [r.simulation_key, urls[r.cover_path] ?? ""]))); };
  useEffect(() => { void loadCovers(); void supabase.auth.getUser().then(async ({ data }) => { if (!data.user) return; const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", data.user.id); setIsStaff((roles ?? []).some((r) => r.role === "admin" || r.role === "moderator")); }); }, []);
  const saveCover = async (key: string, path: string) => { const { error } = await supabase.from("simulation_covers").upsert({ simulation_key: key, cover_path: path, updated_at: new Date().toISOString() }); if (error) toast.error(error.message); else await loadCovers(); };
  const items = useMemo(() => simulations.filter((s) => match(f, s) && `${s.title} ${s.institution} ${s.career} ${s.code}`.toLowerCase().includes(q.toLowerCase())), [q, f]);
  return (
    <>
      <PublicHeader />
      <main className="mx-auto min-h-screen max-w-[1500px] px-5 pb-20 pt-28 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-8">
          <div><span className="label-ops">C01 // OPS · Arquivo</span><h1 className="mt-2 font-display text-5xl font-black uppercase sm:text-6xl">Operações simuladas</h1><p className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Treine como será cobrado.</p></div>
          <DemoTag />
        </div>
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-px border border-border bg-border">
            {filters.map((x) => <button key={x} onClick={() => setF(x)} className={cn("px-3 py-2 font-mono text-[10px] uppercase tracking-widest transition-colors", f === x ? "bg-foreground text-background" : "bg-background text-muted-foreground hover:text-foreground")}>{x}</button>)}
          </div>
          <label className="relative block lg:w-80"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="PESQUISAR OPERAÇÃO" className="h-10 w-full border border-border bg-card pl-10 pr-3 font-mono text-xs uppercase tracking-wider outline-none placeholder:text-subtle focus:border-primary" /></label>
        </div>
        <p className="mt-6 label-ops">{items.length} operações localizadas</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map((s) => <DossierCard key={s.id} item={s} coverUrl={covers[s.id]} action={isStaff ? <CoverButton folder={`simulations/${s.id}`} onUploaded={(path) => saveCover(s.id, path)} /> : undefined} />)}</div>
        {!items.length && <div className="mt-4 border border-dashed border-border p-12 text-center font-mono text-xs uppercase tracking-widest text-subtle">Nenhuma operação neste filtro.</div>}
      </main>
    </>
  );
}
