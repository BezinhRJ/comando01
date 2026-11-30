/**
 * PAPIRO — Registrador de Estudos
 * Drawer lateral tático para cronômetro e registro de sessão de estudo.
 * Histórico persistido em localStorage; futuro: sync com study_sessions.
 */
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Square,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/* ─── Timer helpers ─────────────────────────────────────────────── */
const TIMER_KEY = "c01_papiro_timer";
type TimerState = { startedAt: number | null; accumulated: number; running: boolean };
const emptyTimer: TimerState = { startedAt: null, accumulated: 0, running: false };

function readTimer(): TimerState {
  if (typeof window === "undefined") return emptyTimer;
  try { return JSON.parse(localStorage.getItem(TIMER_KEY) ?? "null") ?? emptyTimer; }
  catch { return emptyTimer; }
}
function timerSeconds(s: TimerState) {
  return Math.floor((s.accumulated + (s.running && s.startedAt ? Date.now() - s.startedAt : 0)) / 1000);
}
function fmtTime(v: number) {
  const h = Math.floor(v / 3600);
  const m = Math.floor((v % 3600) / 60);
  const s = v % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/* ─── Log local ─────────────────────────────────────────────────── */
const LOG_KEY = "c01_papiro_log";
type LogEntry = {
  id: string;
  date: string;
  subject: string;
  certas: number;
  total: number;
  horas: number;
  minutos: number;
};
function readLog(): LogEntry[] {
  try { return JSON.parse(localStorage.getItem(LOG_KEY) ?? "[]"); }
  catch { return []; }
}
function appendLog(e: LogEntry) {
  const log = readLog();
  log.unshift(e);
  localStorage.setItem(LOG_KEY, JSON.stringify(log.slice(0, 50)));
}

/* ─── Types ─────────────────────────────────────────────────────── */
type Subject = { id: string; name: string };

/* ─── Componente ────────────────────────────────────────────────── */
export function PapiroDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  /* Timer */
  const [timer, setTimer] = useState<TimerState>(emptyTimer);
  const [tick, setTick] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* Form */
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectId, setSubjectId] = useState("");
  const [certas, setCertas] = useState("");
  const [total, setTotal] = useState("");
  const [horas, setHoras] = useState("0");
  const [minutos, setMinutos] = useState("0");
  const [saving, setSaving] = useState(false);

  /* Log local */
  const [log, setLog] = useState<LogEntry[]>([]);

  /* Carregar ao montar */
  useEffect(() => {
    setTimer(readTimer());
    setLog(readLog());
    supabase.from("subjects").select("id,name").order("display_order").then(({ data }) => {
      if (data) setSubjects(data);
    });
  }, []);

  /* Tick do cronômetro */
  useEffect(() => {
    if (!timer.running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => setTick((v) => v + 1), 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [timer.running]);
  void tick;

  /* ── Fechar com Escape ── */
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  /* ── Timer actions ── */
  function saveTimer(next: TimerState) {
    setTimer(next);
    localStorage.setItem(TIMER_KEY, JSON.stringify(next));
  }
  function startTimer() {
    saveTimer({ startedAt: Date.now(), accumulated: 0, running: true });
  }
  function toggleTimer() {
    if (timer.running) {
      saveTimer({ startedAt: null, accumulated: timerSeconds(timer) * 1000, running: false });
    } else {
      saveTimer({ ...timer, startedAt: Date.now(), running: true });
    }
  }
  function resetTimer() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    localStorage.removeItem(TIMER_KEY);
    setTimer(emptyTimer);
  }
  function absorbTimer() {
    /* Transfere o tempo do cronômetro para o form */
    const secs = timerSeconds(timer);
    setHoras(String(Math.floor(secs / 3600)));
    setMinutos(String(Math.floor((secs % 3600) / 60)));
  }

  /* ── Salvar registro ── */
  async function salvar() {
    if (!subjectId) { toast.error("Selecione uma disciplina."); return; }
    const certasN = parseInt(certas) || 0;
    const totalN = parseInt(total) || 0;
    const horasN = parseInt(horas) || 0;
    const minutosN = parseInt(minutos) || 0;

    setSaving(true);

    const subjectName = subjects.find((s) => s.id === subjectId)?.name ?? "";

    const entry: LogEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().slice(0, 10),
      subject: subjectName,
      certas: certasN,
      total: totalN,
      horas: horasN,
      minutos: minutosN,
    };
    appendLog(entry);
    setLog(readLog());

    /* Reset form */
    setCertas("");
    setTotal("");
    setHoras("0");
    setMinutos("0");
    setSubjectId("");
    if (timer.running || timer.accumulated > 0) resetTimer();

    setSaving(false);
    toast.success("Registro salvo no PAPIRO.");
  }

  /* ── Rendimento ── */
  const certasN = parseInt(certas) || 0;
  const totalN = parseInt(total) || 0;
  const rendimento = totalN > 0 ? Math.round((certasN / totalN) * 100) : null;
  const rendTone =
    rendimento === null ? "text-muted-foreground"
    : rendimento >= 70 ? "text-success"
    : rendimento >= 50 ? "text-warning"
    : "text-primary";

  const secs = timerSeconds(timer);

  if (!open) return null;

  return (
    <>
      {/* Overlay */}
      <button
        aria-label="Fechar PAPIRO"
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer */}
      <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-sidebar overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border bg-zinc-950 px-5 py-4">
          <div>
            <span className="font-mono text-[9px] tracking-widest text-primary">SISTEMA // REGISTRO</span>
            <h2 className="font-display text-2xl font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <span className="text-xl">💀</span> PAPIRO
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors p-1"
            aria-label="Fechar"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">

          {/* ── Cronômetro ── */}
          <section className="border-b border-border px-5 py-5 bg-zinc-950/60">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="size-3.5 text-primary" />
              <span className="font-mono text-[10px] tracking-widest text-primary uppercase">Cronômetro de operação</span>
            </div>

            {/* Display */}
            <div className="text-center py-4">
              <span
                className={`font-display tabular-nums text-6xl font-bold tracking-tight ${
                  timer.running ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {fmtTime(secs)}
              </span>
              {timer.running && (
                <div className="mt-2 flex items-center justify-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-primary animate-pulse" />
                  <span className="font-mono text-[10px] text-primary">EM ANDAMENTO</span>
                </div>
              )}
            </div>

            {/* Controles */}
            <div className="flex gap-2 mt-2">
              {!timer.running && timer.accumulated === 0 ? (
                <Button onClick={startTimer} className="flex-1 gap-2">
                  <Play className="size-4" /> Iniciar
                </Button>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={toggleTimer}
                    className="flex-1 gap-2"
                  >
                    {timer.running ? <Pause className="size-4" /> : <Play className="size-4" />}
                    {timer.running ? "Pausar" : "Continuar"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={absorbTimer}
                    className="gap-2 text-xs"
                    title="Transferir tempo para o registro"
                  >
                    <ChevronRight className="size-4" /> Usar
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={resetTimer}
                    className="text-muted-foreground hover:text-primary"
                    title="Zerar"
                  >
                    <RotateCcw className="size-4" />
                  </Button>
                </>
              )}
            </div>
          </section>

          {/* ── Formulário de registro ── */}
          <section className="border-b border-border px-5 py-5">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="size-3.5 text-primary" />
              <span className="font-mono text-[10px] tracking-widest text-primary uppercase">Registrar sessão</span>
            </div>

            {/* Disciplina */}
            <div className="mb-3">
              <label className="label-ops mb-1.5 block">Disciplina</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full border border-border bg-zinc-900 px-3 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
              >
                <option value="">— selecionar —</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            {/* Questões */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div>
                <label className="label-ops mb-1.5 block text-success">Certas</label>
                <input
                  type="number"
                  min="0"
                  value={certas}
                  onChange={(e) => setCertas(e.target.value)}
                  placeholder="0"
                  className="w-full border border-success/30 bg-success/5 px-3 py-2 text-xs font-mono text-foreground placeholder-muted-foreground focus:border-success focus:outline-none"
                />
              </div>
              <div>
                <label className="label-ops mb-1.5 block text-primary">Erradas</label>
                <input
                  type="number"
                  min="0"
                  readOnly
                  value={totalN > 0 && certasN >= 0 ? String(Math.max(0, totalN - certasN)) : ""}
                  placeholder="—"
                  className="w-full border border-primary/20 bg-primary/5 px-3 py-2 text-xs font-mono text-muted-foreground cursor-default"
                />
              </div>
              <div>
                <label className="label-ops mb-1.5 block">Total</label>
                <input
                  type="number"
                  min="0"
                  value={total}
                  onChange={(e) => setTotal(e.target.value)}
                  placeholder="0"
                  className="w-full border border-border bg-zinc-900 px-3 py-2 text-xs font-mono text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Rendimento */}
            {rendimento !== null && (
              <div className="mb-3 border border-border bg-zinc-950/60 px-3 py-2 flex items-center justify-between">
                <span className="label-ops">Rendimento</span>
                <span className={`font-display text-xl font-bold tabular-nums ${rendTone}`}>
                  {rendimento}%
                </span>
              </div>
            )}

            {/* Tempo */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div>
                <label className="label-ops mb-1.5 block">Horas líquidas</label>
                <input
                  type="number"
                  min="0"
                  value={horas}
                  onChange={(e) => setHoras(e.target.value)}
                  className="w-full border border-border bg-zinc-900 px-3 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="label-ops mb-1.5 block">Minutos</label>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={minutos}
                  onChange={(e) => setMinutos(e.target.value)}
                  className="w-full border border-border bg-zinc-900 px-3 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <Button
              onClick={salvar}
              disabled={saving || !subjectId}
              className="w-full gap-2"
            >
              <Save className="size-4" />
              {saving ? "Salvando..." : "Salvar estudo"}
            </Button>
          </section>

          {/* ── Histórico ── */}
          <section className="px-5 py-5">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle2 className="size-3.5 text-primary" />
              <span className="font-mono text-[10px] tracking-widest text-primary uppercase">Histórico recente</span>
              <span className="ml-auto font-mono text-[10px] text-muted-foreground">{log.length} registros</span>
            </div>

            {log.length === 0 ? (
              <p className="text-xs text-muted-foreground font-mono text-center py-6">
                Nenhum registro ainda. Inicie uma operação.
              </p>
            ) : (
              <div className="space-y-2">
                {log.slice(0, 10).map((entry) => {
                  const rend = entry.total > 0 ? Math.round((entry.certas / entry.total) * 100) : null;
                  const rendClass =
                    rend === null ? "text-muted-foreground"
                    : rend >= 70 ? "text-success"
                    : rend >= 50 ? "text-warning"
                    : "text-primary";
                  const tempoStr =
                    entry.horas > 0 || entry.minutos > 0
                      ? `${entry.horas}h${String(entry.minutos).padStart(2, "0")}m`
                      : "—";
                  return (
                    <div
                      key={entry.id}
                      className="border border-border bg-zinc-950/40 px-3 py-2.5 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[10px] text-muted-foreground">
                          {entry.date.split("-").reverse().join("/")}
                        </div>
                        <div className="text-xs font-semibold text-foreground truncate mt-0.5">
                          {entry.subject}
                        </div>
                        <div className="font-mono text-[10px] text-muted-foreground mt-0.5">
                          <Clock className="inline size-3 mr-1" />{tempoStr}
                          {entry.total > 0 && (
                            <span className="ml-2">· {entry.certas}/{entry.total} questões</span>
                          )}
                        </div>
                      </div>
                      {rend !== null && (
                        <span className={`font-display text-lg font-bold tabular-nums shrink-0 ${rendClass}`}>
                          {rend}%
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </aside>
    </>
  );
}
