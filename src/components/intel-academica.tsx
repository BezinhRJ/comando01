/**
 * Intel Acadêmica — Painel de métricas de questões do PAPIRO
 * Lê do localStorage (c01_papiro_log) e reage ao evento c01-papiro-log-changed.
 */
import { AlertTriangle, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { readPapiroLog, type PapiroLogEntry } from "@/components/papiro/papiro-drawer";

/* ─── helpers ───────────────────────────────────────────────────────── */
type DisciplinaStats = {
  subject: string;
  certas: number;
  total: number;
  rendimento: number; // 0-100
};

function calcStats(entries: PapiroLogEntry[]) {
  const map = new Map<string, { certas: number; total: number }>();
  let totalCertas = 0;
  let totalQuestoes = 0;
  let totalHoras = 0;

  for (const e of entries) {
    totalCertas += e.certas;
    totalQuestoes += e.total;
    totalHoras += e.horas + e.minutos / 60;

    const key = e.subject || e.subjectId || "Outras";
    const cur = map.get(key) ?? { certas: 0, total: 0 };
    map.set(key, { certas: cur.certas + e.certas, total: cur.total + e.total });
  }

  const disciplinas: DisciplinaStats[] = Array.from(map.entries())
    .map(([subject, { certas, total }]) => ({
      subject,
      certas,
      total,
      rendimento: total > 0 ? Math.round((certas / total) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total); // ordena por volume

  const rendimentoGlobal =
    totalQuestoes > 0 ? Math.round((totalCertas / totalQuestoes) * 100) : 0;

  return {
    totalCertas,
    totalQuestoes,
    totalErradas: totalQuestoes - totalCertas,
    totalHoras: Math.round(totalHoras * 10) / 10,
    rendimentoGlobal,
    disciplinas,
  };
}

/* ─── Barra de disciplina estilo tático ────────────────────────────── */
function DisciplinaBar({ item }: { item: DisciplinaStats }) {
  const { rendimento, certas, total, subject } = item;
  const erradas = total - certas;

  const level =
    rendimento >= 75
      ? { label: "BOM", cls: "text-success border-success/60" }
      : rendimento >= 60
        ? { label: "ESTÁVEL", cls: "text-foreground border-border" }
        : rendimento >= 50
          ? { label: "ATENÇÃO", cls: "text-primary border-primary/60" }
          : { label: "CRÍTICO", cls: "text-destructive border-destructive/60" };

  return (
    <div className="group flex flex-col gap-1.5">
      {/* cabeçalho da barra */}
      <div className="flex items-baseline justify-between">
        <span className="max-w-[55%] truncate font-mono text-[11px] uppercase tracking-wider text-foreground">
          {subject}
        </span>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] text-muted-foreground">
            {certas}C · {erradas}E · {total}Q
          </span>
          <span className={`border px-1 py-px font-mono text-[9px] uppercase tracking-widest ${level.cls}`}>
            {level.label}
          </span>
          <span className="w-10 text-right font-display text-sm font-black tabular-nums">
            {rendimento}%
          </span>
        </div>
      </div>

      {/* trilho + preenchimento */}
      <div className="relative h-2 w-full overflow-hidden border border-border bg-zinc-900">
        {/* fundo de erradas */}
        <div
          className="absolute left-0 top-0 h-full bg-red-900/40"
          style={{ width: `${100 - rendimento}%`, marginLeft: `${rendimento}%` }}
        />
        {/* fill de certas */}
        <div
          className="absolute left-0 top-0 h-full bg-primary transition-all duration-500"
          style={{ width: `${rendimento}%` }}
        />
      </div>
    </div>
  );
}

/* ─── Tile de métrica ────────────────────────────────────────────── */
function MetricTile({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="border border-border bg-zinc-950 p-3">
      <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </span>
      <span className="mt-1 block font-display text-2xl font-black tabular-nums">
        {value}
      </span>
      {sub && (
        <span className="mt-0.5 block font-mono text-[9px] text-subtle">{sub}</span>
      )}
    </div>
  );
}

/* ─── Componente principal ──────────────────────────────────────── */
export function IntelAcademica() {
  const [entries, setEntries] = useState<PapiroLogEntry[]>([]);

  // leitura inicial + escuta ao evento do PAPIRO
  useEffect(() => {
    setEntries(readPapiroLog());
    function onUpdate() {
      setEntries(readPapiroLog());
    }
    window.addEventListener("c01-papiro-log-changed", onUpdate);
    return () => window.removeEventListener("c01-papiro-log-changed", onUpdate);
  }, []);

  if (entries.length === 0) {
    return (
      <p className="py-8 text-center font-mono text-xs text-subtle">
        Nenhuma sessão registrada no PAPIRO ainda.
      </p>
    );
  }

  const { totalCertas, totalQuestoes, totalErradas, rendimentoGlobal, totalHoras, disciplinas } =
    calcStats(entries);

  const critica = [...disciplinas].sort((a, b) => a.rendimento - b.rendimento)[0];

  return (
    <div className="flex flex-col gap-5">
      {/* ── Métricas globais ── */}
      <div className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
        <MetricTile
          label="Rendimento"
          value={`${rendimentoGlobal}%`}
          sub="aproveitamento global"
        />
        <MetricTile
          label="Questões"
          value={totalQuestoes.toLocaleString("pt-BR")}
          sub={`${totalCertas}C · ${totalErradas}E`}
        />
        <MetricTile
          label="Certas"
          value={totalCertas.toLocaleString("pt-BR")}
          sub={`${totalQuestoes > 0 ? Math.round((totalCertas / totalQuestoes) * 100) : 0}% do total`}
        />
        <MetricTile
          label="Horas"
          value={`${totalHoras}h`}
          sub={`${entries.length} sessões no PAPIRO`}
        />
      </div>

      {/* ── Separador com título ── */}
      <div className="flex items-center gap-3">
        <TrendingUp className="size-3.5 text-muted-foreground" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Desempenho por disciplina
        </span>
        <div className="flex-1 border-t border-border" />
        <span className="font-mono text-[9px] text-subtle">
          {disciplinas.length} disciplinas
        </span>
      </div>

      {/* ── Barras por disciplina ── */}
      <div className="flex flex-col gap-3">
        {disciplinas.map((d) => (
          <DisciplinaBar key={d.subject} item={d} />
        ))}
      </div>

      {/* ── Ponto crítico ── */}
      {critica && critica.rendimento < 75 && (
        <div className="mt-1 flex gap-3 border-l-2 border-primary bg-primary/5 p-4">
          <AlertTriangle className="size-4 shrink-0 text-primary" />
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
              Ponto crítico identificado
            </span>
            <p className="mt-1 text-sm text-muted-foreground">
              <strong>{critica.subject}</strong> apresenta{" "}
              {critica.rendimento}% de aproveitamento — menor taxa registrada.
              {critica.total < 10 && " Volume baixo de questões."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
