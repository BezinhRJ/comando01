import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import {
  IntelBars,
  MedalPatch,
  MetricStrip,
  Panel,
  Sparkline,
  StatusDot,
} from "@/components/ops";
import { supabase } from "@/integrations/supabase/client";
import { medals as demoMedals, ranking } from "@/lib/demo-data";
import type { IntelLevel } from "@/lib/demo-data";
import { ProfileCard } from "@/components/profile-card";

export const Route = createFileRoute("/_authenticated/base")({
  head: () => ({
    meta: [
      { title: "Base — COMANDO 01" },
      { name: "description", content: "Seu centro de operações pessoal: Intel, missão atual e próximas operações." },
      { property: "og:title", content: "Base — COMANDO 01" },
      { property: "og:description", content: "Centro de operações pessoal do operador." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Base,
});

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

function intelLevel(value: number): IntelLevel {
  if (value < 50) return "CRÍTICO";
  if (value < 60) return "ATENÇÃO";
  if (value < 75) return "ESTÁVEL";
  return "BOM";
}

type MissionRow = {
  id: string;
  code: string;
  title: string;
  estimated_minutes: number;
  subject: string;
  plan_id: string;
};

type RecentOp = {
  code: string;
  title: string;
  date: string;
  accuracy: number;
  position: number;
};

type IntelRow = { subject: string; value: number; level: IntelLevel };

function Base() {
  const [name, setName] = useState("Operador");
  const [currentMedal, setCurrentMedal] = useState("Bravura");
  const [metrics, setMetrics] = useState([
    { label: "Aproveitamento", value: "—" },
    { label: "Missões concluídas", value: "—" },
    { label: "Sequência", value: "— dias" },
    { label: "Questões", value: "—" },
    { label: "Ranking", value: "—" },
    { label: "Medalha atual", value: "—" },
  ]);
  const [intel, setIntel] = useState<IntelRow[]>([]);
  const [evolution, setEvolution] = useState<number[]>([]);
  const [currentMission, setCurrentMission] = useState<MissionRow | null>(null);
  const [currentMissionProgress, setCurrentMissionProgress] = useState(0);
  const [nextMissions, setNextMissions] = useState<MissionRow[]>([]);
  const [recentOps, setRecentOps] = useState<RecentOp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const uid = user.id;

      // ── Perfil ──────────────────────────────────────────────
      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name, current_medal")
        .eq("id", uid)
        .maybeSingle();

      if (profile?.display_name)
        setName(profile.display_name.split(" ")[0] ?? "Operador");
      if (profile?.current_medal) setCurrentMedal(profile.current_medal);

      // ── Simulados concluídos ─────────────────────────────────
      const { data: attempts } = await supabase
        .from("simulation_attempts")
        .select("correct_count, incorrect_count, annulled_count, started_at, simulation_id")
        .eq("user_id", uid)
        .eq("status", "submitted")
        .order("started_at", { ascending: false });

      const totalCorrect = attempts?.reduce((s, a) => s + a.correct_count, 0) ?? 0;
      const totalAnswered = attempts?.reduce(
        (s, a) => s + a.correct_count + a.incorrect_count,
        0,
      ) ?? 0;
      const globalAccuracy = totalAnswered > 0
        ? Math.round((totalCorrect / totalAnswered) * 100)
        : 0;
      const totalQuestions = attempts?.reduce(
        (s, a) => s + a.correct_count + a.incorrect_count + a.annulled_count,
        0,
      ) ?? 0;

      // Evolução — últimas 8 operações (accuracy por simulado)
      const evoValues = (attempts ?? [])
        .slice(0, 8)
        .reverse()
        .map((a) => {
          const answered = a.correct_count + a.incorrect_count;
          return answered > 0 ? Math.round((a.correct_count / answered) * 100) : 0;
        });
      setEvolution(evoValues.length > 0 ? evoValues : []);

      // Últimas 4 operações
      const last4 = (attempts ?? []).slice(0, 4);
      if (last4.length > 0) {
        const simIds = last4.map((a) => a.simulation_id);
        const { data: sims } = await supabase
          .from("simulations")
          .select("id, code, title")
          .in("id", simIds);

        const simMap = new Map((sims ?? []).map((s) => [s.id, s]));
        setRecentOps(
          last4.map((a, i) => {
            const sim = simMap.get(a.simulation_id);
            const answered = a.correct_count + a.incorrect_count;
            const acc = answered > 0
              ? Math.round((a.correct_count / answered) * 100)
              : 0;
            return {
              code: sim?.code ?? `OPS-${String(i).padStart(3, "0")}`,
              title: sim?.title ?? "Operação",
              date: new Date(a.started_at).toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "short",
              }).toUpperCase(),
              accuracy: acc,
              position: 0,
            };
          }),
        );
      }

      // ── Intel por disciplina (study_sessions) ───────────────
      const { data: sessions } = await supabase
        .from("study_sessions")
        .select("correct_answers, questions, mission_id")
        .eq("user_id", uid);

      if (sessions && sessions.length > 0) {
        // Buscar subject_id das missões
        const missionIds = [...new Set(sessions.map((s) => s.mission_id))];
        const { data: missionSubjects } = await supabase
          .from("missions")
          .select("id, subject_id, subjects(name)")
          .in("id", missionIds);

        // Agrupar por disciplina
        const bySubject = new Map<string, { correct: number; total: number }>();
        for (const session of sessions) {
          const mission = missionSubjects?.find((m) => m.id === session.mission_id);
          const subjectName =
            (mission?.subjects as { name: string } | null)?.name ?? "Outros";
          const existing = bySubject.get(subjectName) ?? { correct: 0, total: 0 };
          bySubject.set(subjectName, {
            correct: existing.correct + session.correct_answers,
            total: existing.total + session.questions,
          });
        }

        const intelRows: IntelRow[] = Array.from(bySubject.entries())
          .map(([subject, { correct, total }]) => {
            const value = total > 0 ? Math.round((correct / total) * 100) : 0;
            return { subject, value, level: intelLevel(value) };
          })
          .sort((a, b) => a.value - b.value)
          .slice(0, 5);

        setIntel(intelRows);
      }

      // ── Missões concluídas e sequência ──────────────────────
      const { data: missionProgress } = await supabase
        .from("mission_progress")
        .select("completed, completed_at, studied_minutes")
        .eq("user_id", uid)
        .eq("completed", true)
        .order("completed_at", { ascending: false });

      const completedCount = missionProgress?.length ?? 0;

      // Sequência: dias consecutivos com missão concluída
      let streak = 0;
      if (missionProgress && missionProgress.length > 0) {
        const days = new Set(
          missionProgress
            .filter((m) => m.completed_at)
            .map((m) => m.completed_at!.slice(0, 10)),
        );
        const today = new Date();
        for (let i = 0; i < 365; i++) {
          const d = new Date(today);
          d.setDate(today.getDate() - i);
          const key = d.toISOString().slice(0, 10);
          if (days.has(key)) streak++;
          else if (i > 0) break;
        }
      }

      // ── Próximas missões (plano ativo) ───────────────────────
      const { data: activePlan } = await supabase
        .from("plan_activations")
        .select("plan_id")
        .eq("user_id", uid)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (activePlan) {
        // IDs já completadas
        const completedIds = new Set(
          (
            await supabase
              .from("mission_progress")
              .select("mission_id")
              .eq("user_id", uid)
              .eq("completed", true)
          ).data?.map((r) => r.mission_id) ?? [],
        );

        const { data: planMissions } = await supabase
          .from("missions")
          .select("id, code, title, estimated_minutes, subject_id, plan_id, subjects(name)")
          .eq("plan_id", activePlan.plan_id)
          .order("position", { ascending: true });

        const pending = (planMissions ?? []).filter((m) => !completedIds.has(m.id));

        // Missão em andamento = primeira pendente
        if (pending.length > 0) {
          const first = pending[0]!;
          const { data: progressRow } = await supabase
            .from("mission_progress")
            .select("studied_minutes")
            .eq("user_id", uid)
            .eq("mission_id", first.id)
            .maybeSingle();

          const pct = first.estimated_minutes > 0 && progressRow
            ? Math.min(
                100,
                Math.round(
                  (progressRow.studied_minutes / first.estimated_minutes) * 100,
                ),
              )
            : 0;

          setCurrentMission({
            id: first.id,
            code: first.code,
            title: first.title,
            estimated_minutes: first.estimated_minutes,
            subject: (first.subjects as { name: string } | null)?.name ?? "—",
            plan_id: first.plan_id,
          });
          setCurrentMissionProgress(pct);
          setNextMissions(
            pending.slice(1, 6).map((m) => ({
              id: m.id,
              code: m.code,
              title: m.title,
              estimated_minutes: m.estimated_minutes,
              subject: (m.subjects as { name: string } | null)?.name ?? "—",
              plan_id: m.plan_id,
            })),
          );
        }
      }

      // ── Atualizar métricas ───────────────────────────────────
      setMetrics([
        { label: "Aproveitamento", value: totalAnswered > 0 ? `${globalAccuracy}%` : "—" },
        { label: "Missões concluídas", value: String(completedCount) },
        { label: "Sequência", value: `${streak} dias` },
        { label: "Questões", value: totalQuestions.toLocaleString("pt-BR") },
        { label: "Ranking", value: "—" },
        { label: "Medalha atual", value: profile?.current_medal ?? "—" },
      ]);

      setLoading(false);
    })();
  }, []);

  const critical = intel.length > 0
    ? intel[0]!
    : null;

  const liveIntel = intel.length > 0;

  return (
    <AppShell title="Base" code="C01 // BASE-01">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            <StatusDot />Operação em andamento
          </span>
          <h2 className="mt-2 font-display text-4xl font-black uppercase sm:text-5xl">
            {greeting()}, {name}
          </h2>
        </div>
        {loading && (
          <span className="border border-border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-subtle">
            Carregando dados…
          </span>
        )}
      </div>

      <MetricStrip items={metrics} />

      {/* ── Grid principal ── */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">

        {/* Perfil do operador */}
        <div className="lg:col-span-3">
          <ProfileCard />
        </div>

        {/* Intel Acadêmica */}
        <Panel
          code="C01 // INTEL-01"
          title="Intel acadêmica"
          className="lg:col-span-9"
          action={<Link to="/intel" className="label-ops hover:text-foreground">Abrir →</Link>}
        >
          {liveIntel ? (
            <>
              <IntelBars items={intel} />
              <div className="mt-6 grid gap-5 border-t border-border pt-5 md:grid-cols-2">
                {critical && (
                  <div className="flex gap-3 border-l-2 border-primary bg-primary/5 p-4">
                    <AlertTriangle className="size-4 shrink-0 text-primary" />
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
                        Ponto crítico identificado
                      </span>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {critical.subject} apresenta atualmente sua menor taxa de aproveitamento.
                      </p>
                    </div>
                  </div>
                )}
                {evolution.length > 0 && (
                  <div>
                    <span className="label-ops">Evolução · últimas {evolution.length} operações</span>
                    <Sparkline values={evolution} />
                  </div>
                )}
              </div>
            </>
          ) : (
            <p className="py-8 text-center font-mono text-xs text-subtle">
              {loading ? "Carregando intel…" : "Nenhuma sessão de estudo registrada ainda."}
            </p>
          )}
        </Panel>

        {/* Medalha */}
        <Panel code="C01 // ID" title="Medalha atual" className="lg:col-span-4">
          <div className="py-4">
            <MedalPatch name={currentMedal} unlocked shape="shield" />
          </div>
          <p className="text-center font-display text-2xl font-extrabold uppercase">
            {currentMedal}
          </p>
          <div className="mt-5 border-t border-border pt-4">
            <div className="flex justify-between text-xs">
              <span className="label-ops">Próxima · Bravura Distinta</span>
              <span className="font-mono">62%</span>
            </div>
            <div className="mt-2 h-1 bg-border">
              <div className="h-full w-[62%] bg-foreground" />
            </div>
          </div>
        </Panel>

        {/* Missão em andamento */}
        <Panel
          code={currentMission ? `MISSÃO ${currentMission.code} // FICHA` : "C01 // MISSÃO"}
          title="Missão em andamento"
          className="lg:col-span-7"
        >
          {currentMission ? (
            <>
              <dl className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3">
                {[
                  ["Plano", currentMission.plan_id.slice(0, 8).toUpperCase()],
                  ["Disciplina", currentMission.subject],
                  ["Tópico", currentMission.title],
                ].map(([k, v]) => (
                  <div key={k} className="bg-card p-4">
                    <dt className="label-ops">{k}</dt>
                    <dd className="mt-1 font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 flex items-center gap-4">
                <div className="h-1.5 flex-1 bg-border">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${currentMissionProgress}%` }}
                  />
                </div>
                <span className="font-display text-3xl font-black tabular-nums">
                  {currentMissionProgress}%
                </span>
              </div>
              <Link
                to="/plano-de-missao"
                className="group mt-5 inline-flex items-center gap-3 bg-primary px-5 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-primary-foreground hover:bg-primary/85"
              >
                Continuar missão
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </>
          ) : (
            <div className="py-8 text-center">
              <p className="font-mono text-xs text-subtle">
                {loading ? "Carregando missão…" : "Nenhuma missão em andamento."}
              </p>
              {!loading && (
                <Link
                  to="/plano-de-missao"
                  className="group mt-4 inline-flex items-center gap-2 bg-primary px-5 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-primary-foreground hover:bg-primary/85"
                >
                  Iniciar plano de missão
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              )}
            </div>
          )}
        </Panel>

        {/* Ranking do grupo */}
        <Panel code="GRP-ALFA-RJ" title="Ranking do grupo" className="lg:col-span-5">
          <ol className="divide-y divide-border border border-border">
            {ranking.slice(3, 8).map((r) => (
              <li
                key={r.position}
                className={`flex items-center gap-3 px-3 py-2.5 text-sm ${r.me ? "bg-primary/10" : ""}`}
              >
                <span className="w-6 font-mono text-subtle">
                  {String(r.position).padStart(2, "0")}
                </span>
                <span className="flex-1 font-semibold">{r.name}</span>
                <span className="font-mono text-xs">{r.accuracy}%</span>
              </li>
            ))}
          </ol>
        </Panel>

        {/* Últimas operações */}
        <Panel code="C01 // LOG" title="Últimas operações" className="lg:col-span-12">
          {recentOps.length > 0 ? (
            <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {recentOps.map((o) => (
                <div key={o.code} className="bg-card p-4 transition-colors hover:bg-accent">
                  <div className="flex justify-between">
                    <span className="label-ops">{o.code}</span>
                    <span className="label-ops">{o.date}</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold">{o.title}</p>
                  <div className="mt-3 flex items-end justify-between">
                    <span className={`font-display text-3xl font-black ${o.accuracy >= 70 ? "text-success" : ""}`}>
                      {o.accuracy}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center font-mono text-xs text-subtle">
              {loading ? "Carregando operações…" : "Nenhuma operação concluída ainda."}
            </p>
          )}
        </Panel>

        {/* Próximas missões */}
        <Panel code="C01 // MIS" title="Próximas missões" className="lg:col-span-8">
          {nextMissions.length > 0 ? (
            <ul className="divide-y divide-border border border-border">
              {nextMissions.map((m) => (
                <li
                  key={m.id}
                  className="grid grid-cols-[70px_1fr_auto] items-center gap-3 px-4 py-3 text-sm"
                >
                  <span className="font-mono text-[11px] text-subtle">{m.code}</span>
                  <span>
                    <b className="block">{m.title}</b>
                    <span className="text-xs text-muted-foreground">{m.subject}</span>
                  </span>
                  <span className="font-mono text-xs">{m.estimated_minutes} MIN</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center font-mono text-xs text-subtle">
              {loading ? "Carregando missões…" : "Nenhuma missão pendente no plano ativo."}
            </p>
          )}
        </Panel>

        {/* Honrarias */}
        <Panel
          code="C01 // HON"
          title="Honrarias"
          className="lg:col-span-4"
          action={<Link to="/conquistas" className="label-ops hover:text-foreground">Todas →</Link>}
        >
          <div className="grid grid-cols-3 gap-4">
            {demoMedals.slice(0, 6).map((m) => (
              <div key={m.code} className="text-center">
                <MedalPatch size="sm" name={m.name} unlocked={m.unlocked} shape={m.shape} insignia={m.insignia} />
                <span className="mt-2 block font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  {m.name}
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}
