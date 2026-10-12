import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { IntelBars, MedalPatch, MetricStrip, Panel, RankingTable, Sparkline, StatusDot } from "@/components/ops";
import { supabase } from "@/integrations/supabase/client";
import { baseMetrics, evolution, intel, medals, missions, ranking, recentOps } from "@/lib/demo-data";

export const Route = createFileRoute("/_authenticated/base")({ head: () => ({ meta: [{ title: "Base — COMANDO 01" }, { name: "description", content: "Seu centro de operações pessoal: Intel, missão atual e próximas operações." }, { property: "og:title", content: "Base — COMANDO 01" }, { property: "og:description", content: "Centro de operações pessoal do operador." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: Base });

function greeting() { const h = new Date().getHours(); return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; }

function Base() {
  const [name, setName] = useState("Operador");
  useEffect(() => { void (async () => { const { data: { user } } = await supabase.auth.getUser(); if (!user) return; const { data } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(); if (data?.display_name) setName(data.display_name.split(" ")[0] ?? "Operador"); })(); }, []);
  const critical = [...intel].sort((a, b) => a.value - b.value)[0]!;
  return (
    <AppShell title="Base" code="C01 // BASE-01">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground"><StatusDot />Operação em andamento</span><h2 className="mt-2 font-display text-4xl font-black uppercase sm:text-5xl">{greeting()}, {name}</h2></div>
        <span className="border border-border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-subtle">Indicadores em demonstração</span>
      </div>
      <MetricStrip items={baseMetrics} />

      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <Panel code="C01 // INTEL-01" title="Intel acadêmica" className="lg:col-span-8" action={<Link to="/intel" className="label-ops hover:text-foreground">Abrir →</Link>}>
          <IntelBars items={intel} />
          <div className="mt-6 grid gap-5 border-t border-border pt-5 md:grid-cols-2">
            <div className="flex gap-3 border-l-2 border-primary bg-primary/5 p-4"><AlertTriangle className="size-4 shrink-0 text-primary" /><div><span className="font-mono text-[10px] uppercase tracking-widest text-primary">Ponto crítico identificado</span><p className="mt-1 text-sm text-muted-foreground">{critical.subject} apresenta atualmente sua menor taxa de aproveitamento.</p></div></div>
            <div><span className="label-ops">Evolução · últimas 8 operações</span><Sparkline values={evolution} /></div>
          </div>
        </Panel>

        <Panel code="C01 // ID" title="Medalha atual" className="lg:col-span-4">
          <div className="py-4"><MedalPatch name="Bravura" unlocked shape="shield" /></div>
          <p className="text-center font-display text-2xl font-extrabold uppercase">Bravura</p>
          <div className="mt-5 border-t border-border pt-4"><div className="flex justify-between text-xs"><span className="label-ops">Próxima · Bravura Distinta</span><span className="font-mono">62%</span></div><div className="mt-2 h-1 bg-border"><div className="h-full w-[62%] bg-foreground" /></div></div>
        </Panel>

        <Panel code="MISSÃO 024 // FICHA" title="Missão em andamento" className="lg:col-span-7">
          <dl className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3">
            {[["Carreira", "Polícia Federal"], ["Disciplina", "Direito Penal"], ["Tópico", "Teoria do Crime"]].map(([k, v]) => <div key={k} className="bg-card p-4"><dt className="label-ops">{k}</dt><dd className="mt-1 font-semibold">{v}</dd></div>)}
          </dl>
          <div className="mt-5 flex items-center gap-4"><div className="h-1.5 flex-1 bg-border"><div className="h-full w-[68%] bg-primary" /></div><span className="font-display text-3xl font-black tabular-nums">68%</span></div>
          <Link to="/plano-de-missao" className="group mt-5 inline-flex items-center gap-3 bg-primary px-5 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-primary-foreground hover:bg-primary/85">Continuar missão<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
        </Panel>

        <Panel code="GRP-ALFA-RJ" title="Ranking do grupo" className="lg:col-span-5">
          <ol className="divide-y divide-border border border-border">{ranking.slice(3, 8).map((r) => <li key={r.position} className={`flex items-center gap-3 px-3 py-2.5 text-sm ${r.me ? "bg-primary/10" : ""}`}><span className="w-6 font-mono text-subtle">{String(r.position).padStart(2, "0")}</span><span className="flex-1 font-semibold">{r.name}</span><span className="font-mono text-xs">{r.accuracy}%</span></li>)}</ol>
        </Panel>

        <Panel code="C01 // LOG" title="Últimas operações" className="lg:col-span-12">
          <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {recentOps.map((o) => <div key={o.code} className="bg-card p-4 transition-colors hover:bg-accent"><div className="flex justify-between"><span className="label-ops">{o.code}</span><span className="label-ops">{o.date}</span></div><p className="mt-3 text-sm font-semibold">{o.title}</p><div className="mt-3 flex items-end justify-between"><span className={`font-display text-3xl font-black ${o.accuracy >= 70 ? "text-success" : ""}`}>{o.accuracy}%</span><span className="font-mono text-xs text-subtle">#{o.position}</span></div></div>)}
          </div>
        </Panel>

        <Panel code="C01 // MIS" title="Próximas missões" className="lg:col-span-8">
          <ul className="divide-y divide-border border border-border">{missions.filter((m) => !m.done).map((m) => <li key={m.code} className="grid grid-cols-[70px_1fr_auto] items-center gap-3 px-4 py-3 text-sm"><span className="font-mono text-[11px] text-subtle">{m.code}</span><span><b className="block">{m.title}</b><span className="text-xs text-muted-foreground">{m.subject}</span></span><span className="font-mono text-xs">{m.minutes} MIN</span></li>)}</ul>
        </Panel>

        <Panel code="C01 // HON" title="Honrarias" className="lg:col-span-4" action={<Link to="/conquistas" className="label-ops hover:text-foreground">Todas →</Link>}>
          <div className="grid grid-cols-3 gap-4">{medals.slice(0, 6).map((m) => <div key={m.code} className="text-center"><MedalPatch size="sm" name={m.name} unlocked={m.unlocked} shape={m.shape} insignia={m.insignia} /><span className="mt-2 block font-mono text-[9px] uppercase tracking-wider text-muted-foreground">{m.name}</span></div>)}</div>
        </Panel>
      </div>
    </AppShell>
  );
}
