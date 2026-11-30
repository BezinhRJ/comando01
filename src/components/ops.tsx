import { Link } from "@tanstack/react-router";
import { ArrowRight, Lock } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Insignia } from "./insignia";
import command from "@/assets/op-command.jpg";
import corridor from "@/assets/op-corridor.jpg";
import highway from "@/assets/op-highway.jpg";
import range from "@/assets/op-range.jpg";
import type { IntelLevel, Simulation } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

export const opImages = { command, corridor, highway, range };

export function Panel({ code, title, children, className, action, demo }: { code?: string; title?: string; children: ReactNode; className?: string; action?: ReactNode; demo?: boolean }) {
  return (
    <section className={cn("ops-panel p-5 sm:p-6", className)}>
      {(code || title) && (
        <header className="mb-5 flex items-start justify-between gap-4">
          <div>
            {code && <span className="label-ops">{code}</span>}
            {title && <h2 className="mt-1 font-display text-xl font-extrabold uppercase tracking-wide">{title}</h2>}
          </div>
          <div className="flex items-center gap-3">{demo && <DemoTag />}{action}</div>
        </header>
      )}
      {children}
    </section>
  );
}

export function DemoTag() {
  return <span className="border border-border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-subtle">Demonstração</span>;
}

export function StatusDot({ tone = "success" }: { tone?: "success" | "primary" | "muted" }) {
  const c = tone === "success" ? "bg-success" : tone === "primary" ? "bg-primary" : "bg-subtle";
  return <span className={cn("relative inline-flex size-1.5", c)}><span className={cn("absolute inset-0 animate-ping opacity-60", c)} /></span>;
}

export function MetricStrip({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div className="grid grid-cols-2 border border-border bg-secondary sm:grid-cols-3 xl:grid-cols-6">
      {items.map((m, i) => (
        <div key={m.label} className={cn("border-border p-4", i > 0 && "border-l", "max-xl:[&:nth-child(3n+1)]:border-l-0 max-sm:[&:nth-child(odd)]:border-l-0 max-xl:border-t max-xl:[&:nth-child(-n+3)]:border-t-0 max-sm:[&:nth-child(3)]:border-t")}>
          <span className="label-ops">{m.label}</span>
          <strong className="mt-1 block font-display text-2xl font-extrabold uppercase tabular-nums">{m.value}</strong>
        </div>
      ))}
    </div>
  );
}

const levelTone: Record<IntelLevel, string> = { "CRÍTICO": "text-primary", "ATENÇÃO": "text-foreground", "ESTÁVEL": "text-muted-foreground", "BOM": "text-success" };
const barTone: Record<IntelLevel, string> = { "CRÍTICO": "bg-primary", "ATENÇÃO": "bg-foreground/70", "ESTÁVEL": "bg-muted-foreground", "BOM": "bg-success" };

export function IntelBars({ items }: { items: { subject: string; value: number; level: IntelLevel }[] }) {
  return (
    <div className="space-y-4">
      {items.map((it) => (
        <div key={it.subject} className="grid grid-cols-[120px_1fr_48px_70px] items-center gap-3 text-xs sm:grid-cols-[150px_1fr_56px_80px]">
          <span className="font-semibold uppercase tracking-wide">{it.subject}</span>
          <div className="relative h-1.5 bg-border"><div className={cn("absolute inset-y-0 left-0 transition-[width] duration-700", barTone[it.level])} style={{ width: `${it.value}%` }} /></div>
          <span className="text-right font-mono tabular-nums">{it.value}%</span>
          <span className={cn("text-right font-mono text-[10px] tracking-widest", levelTone[it.level])}>{it.level}</span>
        </div>
      ))}
    </div>
  );
}

export function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(...values), min = Math.min(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${30 - ((v - min) / (max - min || 1)) * 26 - 2}`).join(" ");
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-16 w-full" aria-label="Evolução das últimas operações">
      {[8, 15, 22].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} className="stroke-border" strokeWidth="0.3" />)}
      <polyline points={pts} fill="none" className="stroke-success" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function MedalPatch({ name, unlocked, shape, insignia = "shield", size = "md" }: { name: string; unlocked: boolean; shape: string; insignia?: string; size?: "sm" | "md" }) {
  const clip = shape === "hex" ? "polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)" : shape === "diamond" ? "polygon(50% 0,100% 50%,50% 100%,0 50%)" : shape === "plate" ? "polygon(8% 0,92% 0,100% 15%,100% 85%,92% 100%,8% 100%,0 85%,0 15%)" : "polygon(0 0,100% 0,100% 62%,50% 100%,0 62%)";
  const dim = size === "sm" ? "size-14" : "size-24";
  return (
    <div className={cn("relative mx-auto", dim)} aria-label={`${name}${unlocked ? "" : " (bloqueada)"}`}>
      <div className={cn("absolute inset-0", unlocked ? "metal" : "bg-accent")} style={{ clipPath: clip }} />
      <div className={cn("absolute inset-[3px] grid place-items-center", unlocked ? "bg-card" : "bg-secondary")} style={{ clipPath: clip }}>
        <div className={cn(size === "sm" ? "size-7" : "size-12", unlocked ? "text-foreground" : "text-subtle opacity-50 grayscale")}><Insignia kind={insignia} /></div>
        {!unlocked && <Lock className="absolute bottom-[22%] size-3 text-subtle" />}
      </div>
    </div>
  );
}

export function RankingTable({ rows }: { rows: { position: number; name: string; accuracy: number; ops: number; score: number; medal: string; me?: boolean }[] }) {
  return (
    <div className="overflow-x-auto border border-border">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-secondary"><tr className="label-ops text-left">{["Pos", "Operador", "Aproveitamento", "Operações", "Pontos", "Medalha"].map((h) => <th key={h} className="px-4 py-3 font-normal">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-border">
          {rows.map((r) => (
            <tr key={r.position} className={cn("bg-card transition-colors hover:bg-accent", r.me && "bg-primary/10 hover:bg-primary/15")}>
              <td className={cn("px-4 py-3 font-mono", r.position <= 3 ? "text-foreground" : "text-subtle")}>{r.position <= 3 && <span className="mr-2 inline-block h-3 w-[2px] bg-primary align-middle" />}{String(r.position).padStart(2, "0")}</td>
              <td className="px-4 py-3 font-semibold">{r.name}</td>
              <td className="px-4 py-3 font-mono tabular-nums">{r.accuracy}%</td>
              <td className="px-4 py-3 font-mono tabular-nums">{r.ops}</td>
              <td className="px-4 py-3 font-mono tabular-nums">{r.score.toLocaleString("pt-BR")}</td>
              <td className="px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{r.medal}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DossierCard({ item, coverUrl, action, pending = false }: { item: Simulation; coverUrl?: string | null | undefined; action?: ReactNode; pending?: boolean }) {
  const h = Math.floor(item.minutes / 60), m = item.minutes % 60;
  const done = item.status === "done";
  return (
    <article className="ops-panel group flex flex-col">
      <div className="flex items-center justify-end border-b border-border px-4 py-2.5"><span className="label-ops">{item.short}</span></div>
      <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
        {action}
        {!pending && <FadeImg src={coverUrl || opImages[item.image]} />}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
        <span className="absolute bottom-3 left-4 font-mono text-[10px] tracking-widest text-muted-foreground">{item.phase.toUpperCase()}</span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-2xl font-extrabold uppercase leading-none">{item.institution}</h3>
        <span className="mt-1 label-ops">{item.career}</span>
        <dl className="mt-4 grid grid-cols-3 border-y border-border py-3 text-xs opacity-80 transition-opacity group-hover:opacity-100">
          <div><dt className="label-ops">Banca</dt><dd className="mt-1 font-mono uppercase">{item.board}</dd></div>
          <div><dt className="label-ops">Questões</dt><dd className="mt-1 font-mono">{item.questions}</dd></div>
          <div><dt className="label-ops">Duração</dt><dd className="mt-1 font-mono">{String(h).padStart(2, "0")}H{String(m).padStart(2, "0")}</dd></div>
        </dl>
        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 font-mono uppercase tracking-wider">{done ? <><StatusDot tone="muted" />Concluída</> : <><StatusDot />Disponível</>}</span>
            {done && <span className="font-mono"><b className="text-success">{item.accuracy}%</b> <span className="text-subtle">· #{item.position}</span></span>}
          </div>
          <Link to="/simulados/$id" params={{ id: item.id }} className="mt-3 flex items-center justify-between border border-border px-4 py-3 font-mono text-[11px] uppercase tracking-widest transition-colors hover:border-primary hover:text-foreground">
            {done ? "Ver debriefing" : "Abrir operação"}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Image that stays invisible until fully loaded, so stale or fallback pictures never flash. */
export function FadeImg({ src, className }: { src: string; className?: string }) {
  const [loaded, setLoaded] = useState<string | null>(null);
  return <img key={src} src={src} alt="" width={1024} height={640} onLoad={() => setLoaded(src)} className={cn("size-full object-cover grayscale-[35%] transition duration-500 group-hover:scale-[1.02]", loaded === src ? "opacity-70 group-hover:opacity-85" : "opacity-0", className)} />;
}
