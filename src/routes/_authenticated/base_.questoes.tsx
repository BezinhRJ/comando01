import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Target, TrendingUp, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Panel } from "@/components/ops";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/base_/questoes")({
  head: () => ({ meta: [{ title: "Questões — COMANDO 01" }] }),
  component: Questoes,
});

type Stats = {
  certas: number;
  erradas: number;
  anuladas: number;
  total: number;
  aproveitamento: number;
  horasLiquidas: number;
};

const emptyStats = (): Stats => ({
  certas: 0,
  erradas: 0,
  anuladas: 0,
  total: 0,
  aproveitamento: 0,
  horasLiquidas: 0,
});

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function StatBox({
  label,
  value,
  sub,
  tone = "neutral",
  icon: Icon,
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "green" | "red" | "yellow" | "neutral" | "blue";
  icon?: React.ComponentType<{ className?: string }>;
}) {
  const toneClass = {
    green: "text-success",
    red: "text-primary",
    yellow: "text-warning",
    blue: "text-blue-400",
    neutral: "text-foreground",
  }[tone];

  return (
    <div className="stat-card flex flex-col gap-2">
      <div className="flex items-center gap-2">
        {Icon && <Icon className={`size-4 shrink-0 ${toneClass}`} />}
        <span className="label-ops">{label}</span>
      </div>
      <strong className={`font-display text-3xl font-black tabular-nums ${toneClass}`}>
        {value}
      </strong>
      {sub && <span className="font-mono text-xs text-muted-foreground">{sub}</span>}
    </div>
  );
}

function ProgressBar({
  value,
  tone = "neutral",
}: {
  value: number;
  tone?: "green" | "red" | "neutral";
}) {
  const barClass =
    tone === "green" ? "bg-success" : tone === "red" ? "bg-primary" : "bg-foreground/60";
  return (
    <div className="h-1.5 w-full bg-border">
      <div
        className={`h-full transition-all duration-700 ${barClass}`}
        style={{ width: `${Math.min(100, value)}%` }}
      />
    </div>
  );
}

function StatsGrid({ stats, loading }: { stats: Stats; loading: boolean }) {
  const total = stats.certas + stats.erradas;
  const pctCertas = total > 0 ? (stats.certas / total) * 100 : 0;
  const pctErradas = total > 0 ? (stats.erradas / total) * 100 : 0;

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="stat-card animate-pulse h-24" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatBox
          icon={CheckCircle2}
          label="Certas"
          value={stats.certas.toLocaleString("pt-BR")}
          sub={`${pctCertas.toFixed(1)}% do total`}
          tone="green"
        />
        <StatBox
          icon={XCircle}
          label="Erradas"
          value={stats.erradas.toLocaleString("pt-BR")}
          sub={`${pctErradas.toFixed(1)}% do total`}
          tone="red"
        />
        <StatBox
          icon={AlertCircle}
          label="Anuladas"
          value={stats.anuladas.toLocaleString("pt-BR")}
          tone="yellow"
        />
        <StatBox
          icon={Target}
          label="Total"
          value={stats.total.toLocaleString("pt-BR")}
          sub="questões respondidas"
          tone="neutral"
        />
        <StatBox
          icon={TrendingUp}
          label="Aproveitamento"
          value={`${stats.aproveitamento}%`}
          sub={stats.aproveitamento >= 70 ? "Acima da meta" : "Abaixo da meta (70%)"}
          tone={stats.aproveitamento >= 70 ? "green" : stats.aproveitamento >= 50 ? "yellow" : "red"}
        />
        <StatBox
          icon={Clock}
          label="Horas líquidas"
          value={`${Math.floor(stats.horasLiquidas)}h${String(Math.round((stats.horasLiquidas % 1) * 60)).padStart(2, "0")}`}
          sub="tempo de estudo"
          tone="blue"
        />
      </div>

      {/* Barra visual de distribuição */}
      {stats.total > 0 && (
        <div className="border border-border p-4">
          <div className="mb-2 flex justify-between">
            <span className="label-ops">Distribuição das respostas</span>
            <span className="label-ops">{stats.total} total</span>
          </div>
          <div className="flex h-3 overflow-hidden rounded-none border border-border">
            <div
              className="bg-success transition-all duration-700"
              style={{ width: `${pctCertas}%` }}
              title={`Certas: ${stats.certas}`}
            />
            <div
              className="bg-primary transition-all duration-700"
              style={{ width: `${pctErradas}%` }}
              title={`Erradas: ${stats.erradas}`}
            />
            {stats.anuladas > 0 && (
              <div
                className="bg-warning opacity-60 transition-all duration-700"
                style={{ width: `${((stats.anuladas / stats.total) * 100)}%` }}
                title={`Anuladas: ${stats.anuladas}`}
              />
            )}
          </div>
          <div className="mt-2 flex gap-4 font-mono text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="size-2 bg-success" /> Certas</span>
            <span className="flex items-center gap-1.5"><span className="size-2 bg-primary" /> Erradas</span>
            {stats.anuladas > 0 && (
              <span className="flex items-center gap-1.5"><span className="size-2 bg-warning opacity-60" /> Anuladas</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Questoes() {
  const [daily, setDaily] = useState<Stats>(emptyStats());
  const [accumulated, setAccumulated] = useState<Stats>(emptyStats());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const uid = user.id;
      const today = todayKey();

      // Buscar todas as sessões do usuário
      const { data: sessions } = await supabase
        .from("study_sessions")
        .select("correct_answers, questions, studied_seconds, studied_on")
        .eq("user_id", uid);

      if (sessions) {
        // Acumulado (tudo)
        const accCorrect = sessions.reduce((s, r) => s + r.correct_answers, 0);
        const accTotal = sessions.reduce((s, r) => s + r.questions, 0);
        const accWrong = accTotal - accCorrect;
        const accSeconds = sessions.reduce((s, r) => s + r.studied_seconds, 0);

        setAccumulated({
          certas: accCorrect,
          erradas: Math.max(0, accWrong),
          anuladas: 0,
          total: accTotal,
          aproveitamento: accTotal > 0 ? Math.round((accCorrect / accTotal) * 100) : 0,
          horasLiquidas: accSeconds / 3600,
        });

        // Diário (só hoje)
        const todaySessions = sessions.filter((s) => s.studied_on === today);
        const dayCorrect = todaySessions.reduce((s, r) => s + r.correct_answers, 0);
        const dayTotal = todaySessions.reduce((s, r) => s + r.questions, 0);
        const dayWrong = dayTotal - dayCorrect;
        const daySeconds = todaySessions.reduce((s, r) => s + r.studied_seconds, 0);

        setDaily({
          certas: dayCorrect,
          erradas: Math.max(0, dayWrong),
          anuladas: 0,
          total: dayTotal,
          aproveitamento: dayTotal > 0 ? Math.round((dayCorrect / dayTotal) * 100) : 0,
          horasLiquidas: daySeconds / 3600,
        });
      }

      // Anuladas: buscar de simulation_attempts
      const { data: attempts } = await supabase
        .from("simulation_attempts")
        .select("correct_count, incorrect_count, annulled_count, started_at")
        .eq("user_id", uid)
        .eq("status", "submitted");

      if (attempts && attempts.length > 0) {
        const accAnn = attempts.reduce((s, a) => s + a.annulled_count, 0);
        const accC = attempts.reduce((s, a) => s + a.correct_count, 0);
        const accE = attempts.reduce((s, a) => s + a.incorrect_count, 0);
        const accT = accC + accE + accAnn;

        setAccumulated((prev) => ({
          ...prev,
          certas: accC,
          erradas: accE,
          anuladas: accAnn,
          total: accT,
          aproveitamento: accC + accE > 0 ? Math.round((accC / (accC + accE)) * 100) : prev.aproveitamento,
        }));

        // Diário de simulados
        const todayAttempts = attempts.filter(
          (a) => a.started_at && a.started_at.slice(0, 10) === today,
        );
        if (todayAttempts.length > 0) {
          const dC = todayAttempts.reduce((s, a) => s + a.correct_count, 0);
          const dE = todayAttempts.reduce((s, a) => s + a.incorrect_count, 0);
          const dA = todayAttempts.reduce((s, a) => s + a.annulled_count, 0);
          const dT = dC + dE + dA;
          setDaily((prev) => ({
            ...prev,
            certas: dC,
            erradas: dE,
            anuladas: dA,
            total: dT,
            aproveitamento: dC + dE > 0 ? Math.round((dC / (dC + dE)) * 100) : prev.aproveitamento,
          }));
        }
      }

      setLoading(false);
    })();
  }, []);

  return (
    <AppShell title="Questões" code="C01 // QST">
      {/* Sub-nav */}
      <nav className="mb-6 flex gap-1 border-b border-border pb-0">
        {[
          { to: "/base", label: "Dashboard" },
          { to: "/base/questoes", label: "Questões" },
          { to: "/base/disciplinas", label: "Disciplinas" },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to as "/base"}
            className="border-b-2 border-transparent px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground [&.active]:border-primary [&.active]:text-foreground"
            activeOptions={{ exact: true }}
            activeProps={{ className: "border-b-2 border-primary text-foreground" }}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="space-y-8">
        {/* Questões do Dia */}
        <Panel code="C01 // QST-DIA" title="Questões do dia">
          <StatsGrid stats={daily} loading={loading} />
          {!loading && daily.total === 0 && (
            <p className="mt-4 text-center font-mono text-xs text-muted-foreground">
              Nenhuma questão registrada hoje. Complete uma sessão de estudos ou simulado.
            </p>
          )}
        </Panel>

        {/* Questões Acumuladas */}
        <Panel code="C01 // QST-ACC" title="Questões acumuladas">
          <StatsGrid stats={accumulated} loading={loading} />
          {!loading && accumulated.total === 0 && (
            <p className="mt-4 text-center font-mono text-xs text-muted-foreground">
              Nenhuma questão registrada ainda. Complete sessões de estudo ou simulados para ver seu progresso.
            </p>
          )}
        </Panel>
      </div>
    </AppShell>
  );
}
