import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, Clock, Target, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Panel } from "@/components/ops";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/base_/disciplinas")({
  head: () => ({ meta: [{ title: "Disciplinas — COMANDO 01" }] }),
  component: Disciplinas,
});

type SubjectStats = {
  id: string;
  name: string;
  certas: number;
  total: number;
  aproveitamento: number;
  horasLiquidas: number;
  assuntos: TopicStats[];
};

type TopicStats = {
  id: string;
  name: string;
  certas: number;
  total: number;
  aproveitamento: number;
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function AccuracyBadge({ value }: { value: number }) {
  const tone =
    value >= 70
      ? "text-success border-success/40 bg-success/10"
      : value >= 50
        ? "text-warning border-warning/40 bg-warning/10"
        : "text-primary border-primary/40 bg-primary/10";
  return (
    <span className={`border px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${tone}`}>
      {value}%
    </span>
  );
}

function SubjectRow({ subject, expanded, onToggle }: {
  subject: SubjectStats;
  expanded: boolean;
  onToggle: () => void;
}) {
  const hasTopics = subject.assuntos.length > 0;
  const pct = subject.aproveitamento;
  const barColor =
    pct >= 70 ? "bg-success" : pct >= 50 ? "bg-warning" : "bg-primary";

  return (
    <>
      <div
        className={cn(
          "grid items-center gap-4 border-b border-border px-4 py-3 transition-colors",
          "grid-cols-[1fr_80px_80px_60px_80px_32px]",
          "max-sm:grid-cols-[1fr_auto_auto]",
          hasTopics ? "cursor-pointer hover:bg-accent" : "hover:bg-accent/40",
        )}
        onClick={hasTopics ? onToggle : undefined}
        role={hasTopics ? "button" : undefined}
        tabIndex={hasTopics ? 0 : undefined}
        onKeyDown={hasTopics ? (e) => e.key === "Enter" && onToggle() : undefined}
      >
        {/* Nome */}
        <div className="min-w-0">
          <span className="block truncate font-semibold uppercase tracking-wide">
            {subject.name}
          </span>
          <div className="mt-1.5 h-1 w-full max-w-[200px] bg-border">
            <div
              className={`h-full transition-all duration-700 ${barColor}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Questões */}
        <div className="max-sm:hidden text-right">
          <span className="label-ops block">Questões</span>
          <span className="font-mono text-sm tabular-nums">{subject.total.toLocaleString("pt-BR")}</span>
        </div>

        {/* Certas */}
        <div className="max-sm:hidden text-right">
          <span className="label-ops block">Certas</span>
          <span className="font-mono text-sm text-success tabular-nums">{subject.certas.toLocaleString("pt-BR")}</span>
        </div>

        {/* Horas */}
        <div className="max-sm:hidden text-right">
          <span className="label-ops block">Horas</span>
          <span className="font-mono text-sm tabular-nums">
            {Math.floor(subject.horasLiquidas)}h
            {String(Math.round((subject.horasLiquidas % 1) * 60)).padStart(2, "0")}
          </span>
        </div>

        {/* Aproveitamento */}
        <div className="flex justify-end">
          <AccuracyBadge value={pct} />
        </div>

        {/* Expand icon */}
        <div className="flex justify-center text-muted-foreground">
          {hasTopics ? (
            expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />
          ) : (
            <span className="size-4" />
          )}
        </div>
      </div>

      {/* Assuntos expandidos */}
      {expanded && hasTopics && (
        <div className="border-b border-border bg-secondary/40">
          {/* Header */}
          <div className="grid grid-cols-[1fr_80px_80px_80px_32px] gap-4 border-b border-border/60 px-8 py-2">
            <span className="label-ops">Assunto</span>
            <span className="label-ops text-right max-sm:hidden">Questões</span>
            <span className="label-ops text-right max-sm:hidden">Certas</span>
            <span className="label-ops text-right">% Acertos</span>
            <span />
          </div>
          {subject.assuntos.map((topic) => {
            const tpct = topic.aproveitamento;
            const topicBar =
              tpct >= 70 ? "bg-success" : tpct >= 50 ? "bg-warning" : "bg-primary";
            return (
              <div
                key={topic.id}
                className="grid grid-cols-[1fr_80px_80px_80px_32px] items-center gap-4 border-b border-border/40 px-8 py-2.5 last:border-0 hover:bg-accent/30"
              >
                <div className="min-w-0">
                  <span className="block truncate text-sm text-muted-foreground">
                    {topic.name}
                  </span>
                  <div className="mt-1 h-0.5 w-full max-w-[160px] bg-border">
                    <div
                      className={`h-full transition-all duration-700 ${topicBar}`}
                      style={{ width: `${tpct}%` }}
                    />
                  </div>
                </div>
                <span className="max-sm:hidden text-right font-mono text-xs text-muted-foreground tabular-nums">
                  {topic.total}
                </span>
                <span className="max-sm:hidden text-right font-mono text-xs text-success tabular-nums">
                  {topic.certas}
                </span>
                <div className="flex justify-end">
                  <AccuracyBadge value={tpct} />
                </div>
                <span />
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

function SubjectTable({
  subjects,
  loading,
  emptyMessage,
}: {
  subjects: SubjectStats[];
  loading: boolean;
  emptyMessage: string;
}) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  if (loading) {
    return (
      <div className="border border-border">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="animate-pulse border-b border-border p-4 h-14" />
        ))}
      </div>
    );
  }

  if (subjects.length === 0) {
    return (
      <p className="py-8 text-center font-mono text-xs text-muted-foreground">{emptyMessage}</p>
    );
  }

  // Sort by lowest accuracy first
  const sorted = [...subjects].sort((a, b) => a.aproveitamento - b.aproveitamento);

  return (
    <div className="border border-border">
      {/* Table header */}
      <div className="grid grid-cols-[1fr_80px_80px_60px_80px_32px] gap-4 border-b border-border bg-secondary px-4 py-2.5">
        <span className="label-ops">Disciplina</span>
        <span className="label-ops text-right max-sm:hidden">Questões</span>
        <span className="label-ops text-right max-sm:hidden">Certas</span>
        <span className="label-ops text-right max-sm:hidden">Horas</span>
        <span className="label-ops text-right">Aproveit.</span>
        <span />
      </div>
      {sorted.map((s) => (
        <SubjectRow
          key={s.id}
          subject={s}
          expanded={expanded.has(s.id)}
          onToggle={() => toggle(s.id)}
        />
      ))}
    </div>
  );
}

function SummaryBar({ subjects }: { subjects: SubjectStats[] }) {
  if (subjects.length === 0) return null;
  const total = subjects.reduce((s, r) => s + r.total, 0);
  const certas = subjects.reduce((s, r) => s + r.certas, 0);
  const horas = subjects.reduce((s, r) => s + r.horasLiquidas, 0);
  const pct = total > 0 ? Math.round((certas / total) * 100) : 0;

  return (
    <div className="mb-4 grid grid-cols-3 gap-px border border-border bg-border sm:grid-cols-3">
      {[
        { icon: Target, label: "Total de questões", value: total.toLocaleString("pt-BR") },
        { icon: TrendingUp, label: "Aproveitamento médio", value: `${pct}%` },
        { icon: Clock, label: "Horas de estudo", value: `${Math.floor(horas)}h${String(Math.round((horas % 1) * 60)).padStart(2, "0")}` },
      ].map(({ icon: Icon, label, value }) => (
        <div key={label} className="bg-card p-4">
          <div className="flex items-center gap-2">
            <Icon className="size-4 text-muted-foreground" />
            <span className="label-ops">{label}</span>
          </div>
          <strong className="mt-1 block font-display text-2xl font-black tabular-nums">
            {value}
          </strong>
        </div>
      ))}
    </div>
  );
}

function Disciplinas() {
  const [todaySubjects, setTodaySubjects] = useState<SubjectStats[]>([]);
  const [yesterdaySubjects, setYesterdaySubjects] = useState<SubjectStats[]>([]);
  const [allSubjects, setAllSubjects] = useState<SubjectStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const uid = user.id;
      const today = todayKey();
      const yesterday = yesterdayKey();

      // Buscar todas as sessões com missão e subject
      const { data: sessions } = await supabase
        .from("study_sessions")
        .select("correct_answers, questions, studied_seconds, studied_on, mission_id")
        .eq("user_id", uid);

      if (!sessions || sessions.length === 0) {
        setLoading(false);
        return;
      }

      // Buscar missões + subjects + topics
      const missionIds = [...new Set(sessions.map((s) => s.mission_id))];
      const { data: missions } = await supabase
        .from("missions")
        .select("id, subject_id, title, subjects(id, name)")
        .in("id", missionIds);

      // Mapear missão -> subject e mission title como "assunto"
      type MissionInfo = {
        subjectId: string;
        subjectName: string;
        missionTitle: string;
      };

      const missionMap = new Map<string, MissionInfo>();
      for (const m of missions ?? []) {
        const sub = m.subjects as { id: string; name: string } | null;
        if (sub) {
          missionMap.set(m.id, {
            subjectId: sub.id,
            subjectName: sub.name,
            missionTitle: m.title,
          });
        }
      }

      // Função que agrega sessions de um filtro em SubjectStats[]
      function aggregate(filteredSessions: NonNullable<typeof sessions>): SubjectStats[] {
        // subject -> { stats, topics: Map<missionId, TopicStats> }
        const bySubject = new Map<
          string,
          {
            id: string;
            name: string;
            certas: number;
            total: number;
            seconds: number;
            topics: Map<string, { name: string; certas: number; total: number }>;
          }
        >();

        for (const s of filteredSessions) {
          const info = missionMap.get(s.mission_id);
          if (!info) continue;

          const existing = bySubject.get(info.subjectId) ?? {
            id: info.subjectId,
            name: info.subjectName,
            certas: 0,
            total: 0,
            seconds: 0,
            topics: new Map(),
          };

          existing.certas += s.correct_answers;
          existing.total += s.questions;
          existing.seconds += s.studied_seconds;

          // Assunto = título da missão
          const topicKey = s.mission_id;
          const topicExisting = existing.topics.get(topicKey) ?? {
            name: info.missionTitle,
            certas: 0,
            total: 0,
          };
          topicExisting.certas += s.correct_answers;
          topicExisting.total += s.questions;
          existing.topics.set(topicKey, topicExisting);

          bySubject.set(info.subjectId, existing);
        }

        return Array.from(bySubject.values()).map((s) => ({
          id: s.id,
          name: s.name,
          certas: s.certas,
          total: s.total,
          aproveitamento: s.total > 0 ? Math.round((s.certas / s.total) * 100) : 0,
          horasLiquidas: s.seconds / 3600,
          assuntos: Array.from(s.topics.entries()).map(([id, t]) => ({
            id,
            name: t.name,
            certas: t.certas,
            total: t.total,
            aproveitamento: t.total > 0 ? Math.round((t.certas / t.total) * 100) : 0,
          })),
        }));
      }

      setTodaySubjects(aggregate(sessions.filter((s) => s.studied_on === today)));
      setYesterdaySubjects(aggregate(sessions.filter((s) => s.studied_on === yesterday)));
      setAllSubjects(aggregate(sessions));
      setLoading(false);
    })();
  }, []);

  return (
    <AppShell title="Disciplinas" code="C01 // DIS">
      {/* Sub-nav */}
      <nav className="mb-6 flex gap-1 border-b border-border">
        {[
          { to: "/base", label: "Dashboard" },
          { to: "/base/questoes", label: "Questões" },
          { to: "/base/disciplinas", label: "Disciplinas" },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to as "/base"}
            className="border-b-2 border-transparent px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
            activeOptions={{ exact: true }}
            activeProps={{ className: "border-b-2 border-primary text-foreground" }}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="space-y-8">
        {/* Hoje */}
        <Panel code="C01 // DIS-DIA" title="Disciplinas estudadas hoje">
          <SummaryBar subjects={todaySubjects} />
          <SubjectTable
            subjects={todaySubjects}
            loading={loading}
            emptyMessage="Nenhuma disciplina estudada hoje. Registre uma sessão de estudos."
          />
        </Panel>

        {/* Ontem */}
        <Panel code="C01 // DIS-ONT" title="Disciplinas estudadas ontem">
          <SummaryBar subjects={yesterdaySubjects} />
          <SubjectTable
            subjects={yesterdaySubjects}
            loading={loading}
            emptyMessage="Nenhum registro de estudos para ontem."
          />
        </Panel>

        {/* Geral acumulado */}
        <Panel code="C01 // DIS-GERAL" title="Visão geral por disciplina">
          <p className="mb-4 font-mono text-xs text-muted-foreground">
            Todas as sessões · ordenado por menor aproveitamento. Clique em uma disciplina para ver os assuntos.
          </p>
          <SummaryBar subjects={allSubjects} />
          <SubjectTable
            subjects={allSubjects}
            loading={loading}
            emptyMessage="Nenhuma sessão de estudo registrada ainda."
          />
        </Panel>
      </div>
    </AppShell>
  );
}
