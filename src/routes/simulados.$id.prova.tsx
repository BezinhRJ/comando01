/**
 * Ambiente de prova — /simulados/:id/prova
 *
 * Fluxo:
 *  1. Carrega simulado + questões do Supabase
 *  2. Cria ou retoma attempt IN_PROGRESS
 *  3. Exibe questões com alternativas; salva resposta em tempo real
 *  4. Botão "Entregar prova" → chama submit_simulation_attempt()
 *     → vai imediatamente para o ranking
 *  5. Após o deadline: libera comentário do professor + chat dos alunos
 *
 * Folha de resposta (download PDF):
 *  - Gerada com jsPDF + autotable
 *  - Logo C01 no cabeçalho
 *  - Grade com tantos campos quanto question_count
 *
 * NOTA: As tabelas question_comments, question_chat e as colunas deadline_at /
 * seal_c01 existem na migration 0007_simulado_ambiente.sql — até ela rodar no
 * Supabase remoto, usamos `as any` nas chamadas que as referenciam.
 */

import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  MessageSquare,
  Send,
  Shield,
  Trophy,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface SimRow {
  id: string;
  code: string;
  title: string;
  institution: string;
  career: string;
  board: string;
  question_count: number;
  duration_minutes: number;
  phase: string;
  is_free: boolean;
  deadline_at: string | null;
  short_description: string | null;
}

interface QuestionRow {
  id: string;
  position: number;
  statement: string;
  options: { key: string; text: string }[];
  correct_option: string | null; // null = anulada; visível só após deadline
}

interface AttemptRow {
  id: string;
  status: "IN_PROGRESS" | "SUBMITTED";
  submitted_at: string | null;
  score: number | null;
  correct_count: number;
  seal_c01: boolean;
}

interface CommentRow {
  id: string;
  content: string;
  created_at: string;
}

interface ChatRow {
  id: string;
  content: string;
  created_at: string;
  profiles: { full_name: string | null } | null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isPastDeadline(deadline: string | null) {
  if (!deadline) return false;
  return new Date(deadline) < new Date();
}

function formatDeadline(d: string | null) {
  if (!d) return "Sem prazo definido";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(d));
}

function useCountdown(deadlineAt: string | null) {
  const [remaining, setRemaining] = useState("");
  useEffect(() => {
    if (!deadlineAt) return;
    const tick = () => {
      const diff = new Date(deadlineAt).getTime() - Date.now();
      if (diff <= 0) { setRemaining("Encerrado"); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setRemaining(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [deadlineAt]);
  return remaining;
}

// ─── Download da folha de resposta ────────────────────────────────────────────

async function downloadAnswerSheet(sim: SimRow, answers: Record<string, string>) {
  const { default: jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();

  // Cabeçalho
  doc.setFillColor(0, 0, 0);
  doc.rect(0, 0, W, 24, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("COMANDO 01", 14, 10);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text("FOLHA DE RESPOSTA", 14, 16);
  doc.text(`${sim.code} · ${sim.title}`, 14, 21);
  doc.setTextColor(0, 0, 0);

  // Instruções do simulado
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("CONFIGURAÇÃO DO SIMULADO", 14, 32);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const infoLines = [
    `Instituição: ${sim.institution}   Cargo: ${sim.career}   Banca: ${sim.board}`,
    `Questões: ${sim.question_count}   Tempo: ${sim.duration_minutes} min   Fase: ${sim.phase === "PRE_EDITAL" ? "Pré-edital" : "Pós-edital"}`,
    `Prazo de entrega: ${formatDeadline(sim.deadline_at)}`,
    `Instruções: Marque apenas uma alternativa por questão. Leia com atenção antes de marcar.`,
  ];
  infoLines.forEach((line, i) => doc.text(line, 14, 38 + i * 5));

  // Nome do aluno
  doc.setDrawColor(0);
  doc.setLineWidth(0.3);
  doc.text("Nome:", 14, 60);
  doc.line(26, 60, W - 14, 60);
  doc.text("Data:", 14, 67);
  doc.line(24, 67, 80, 67);
  doc.text("Assinatura:", 90, 67);
  doc.line(112, 67, W - 14, 67);

  // Grade de respostas — 5 colunas de questões na página
  const cols = 5;
  const groupSize = Math.ceil(sim.question_count / cols);

  interface SheetRow { q: string; a: string; b: string; c: string; d: string; e: string }
  const rows: SheetRow[] = [];
  for (let i = 1; i <= sim.question_count; i++) {
    const qKey = String(i);
    rows.push({
      q: String(i).padStart(3, "0"),
      a: answers[qKey] === "A" ? "✓" : "",
      b: answers[qKey] === "B" ? "✓" : "",
      c: answers[qKey] === "C" ? "✓" : "",
      d: answers[qKey] === "D" ? "✓" : "",
      e: answers[qKey] === "E" ? "✓" : "",
    });
  }

  const tableData: string[][] = [];
  for (let r = 0; r < groupSize; r++) {
    const row: string[] = [];
    for (let c = 0; c < cols; c++) {
      const idx = c * groupSize + r;
      if (idx < rows.length) {
        const item = rows[idx]!; // sempre definido dentro do range
        row.push(item.q, item.a, item.b, item.c, item.d, item.e);
      } else {
        row.push("", "", "", "", "", "");
      }
    }
    tableData.push(row);
  }

  const head: string[] = [];
  for (let c = 0; c < cols; c++) head.push("Nº", "A", "B", "C", "D", "E");

  autoTable(doc, {
    startY: 72,
    head: [head],
    body: tableData,
    styles: { fontSize: 7, cellPadding: 1.5, halign: "center" },
    headStyles: { fillColor: [30, 30, 30], textColor: 255, fontStyle: "bold" },
    columnStyles: Object.fromEntries(
      Array.from({ length: cols * 6 }, (_, i) => [i, { cellWidth: i % 6 === 0 ? 8 : 6 }]),
    ),
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  doc.save(`folha-resposta-${sim.code}.pdf`);
}

// ─── Rota ─────────────────────────────────────────────────────────────────────

export const Route = createFileRoute("/simulados/$id/prova")({
  loader: async ({ params }) => {
    // `deadline_at` e `short_description` existem após migration 0007
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: sim } = await (supabase as any)
      .from("simulations")
      .select("id,code,title,institution,career,board,question_count,duration_minutes,phase,is_free,deadline_at,short_description")
      .eq("code", params.id)
      .eq("is_published", true)
      .single();
    if (!sim) throw notFound();
    return sim as SimRow;
  },
  head: ({ loaderData: s }) => ({
    meta: [
      { title: s ? `${s.title} · Prova — COMANDO 01` : "Prova — COMANDO 01" },
    ],
  }),
  component: ProvaPage,
});

// ─── Componente principal ─────────────────────────────────────────────────────

function ProvaPage() {
  const sim = Route.useLoaderData() as SimRow;
  const navigate = useNavigate();
  const remaining = useCountdown(sim.deadline_at);
  const past = isPastDeadline(sim.deadline_at);

  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [attempt, setAttempt] = useState<AttemptRow | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({}); // question_id → option key
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  // Chat
  const [openChat, setOpenChat] = useState<string | null>(null); // question_id
  const [chatMessages, setChatMessages] = useState<ChatRow[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [comments, setComments] = useState<Record<string, CommentRow>>({});
  const chatEndRef = useRef<HTMLDivElement>(null);

  // ── Inicializar ──────────────────────────────────────────────────────────
  useEffect(() => {
    void init();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sim.id]);

  const init = async () => {
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { void navigate({ to: "/login" }); return; }
    setUserId(user.id);

    // Questões
    const { data: qs } = await supabase
      .from("simulation_questions")
      .select("id,position,statement,options,correct_option")
      .eq("simulation_id", sim.id)
      .order("position");
    setQuestions((qs as QuestionRow[] | null) ?? []);

    // Buscar ou criar attempt
    // `seal_c01` existe após migration 0007 — cast via any até o tipo ser regenerado
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;

    let att: AttemptRow | null = null;
    const { data: existing } = await db
      .from("simulation_attempts")
      .select("id,status,submitted_at,score,correct_count,seal_c01")
      .eq("simulation_id", sim.id)
      .eq("user_id", user.id)
      .order("started_at", { ascending: false })
      .limit(1)
      .single();

    if (existing) {
      att = existing as AttemptRow;
    } else {
      const { data: created } = await db
        .from("simulation_attempts")
        .insert({ simulation_id: sim.id, user_id: user.id, status: "IN_PROGRESS" })
        .select("id,status,submitted_at,score,correct_count,seal_c01")
        .single();
      att = created as AttemptRow;
    }
    setAttempt(att);
    if (att?.status === "SUBMITTED") setSubmitted(true);

    // Respostas salvas
    if (att) {
      const { data: savedAnswers } = await supabase
        .from("simulation_answers")
        .select("question_id,selected_option")
        .eq("attempt_id", att.id);
      const map: Record<string, string> = {};
      (savedAnswers ?? []).forEach((a) => {
        if (a.selected_option) map[a.question_id] = a.selected_option;
      });
      setAnswers(map);
    }

    // Comentários do professor (só após deadline) — tabela nova via any
    if (isPastDeadline(sim.deadline_at)) {
      const qIds = (qs ?? []).map((q: { id: string }) => q.id);
      if (qIds.length) {
        const { data: comms } = await db
          .from("question_comments")
          .select("id,question_id,content,created_at")
          .in("question_id", qIds);
        const cmap: Record<string, CommentRow> = {};
        ((comms ?? []) as (CommentRow & { question_id: string })[]).forEach((c) => {
          cmap[c.question_id] = c;
        });
        setComments(cmap);
      }
    }

    setLoading(false);
  };

  // ── Marcar alternativa ───────────────────────────────────────────────────
  const markAnswer = useCallback(async (questionId: string, option: string) => {
    if (submitted || !attempt) return;
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
    await supabase
      .from("simulation_answers")
      .upsert(
        { attempt_id: attempt.id, question_id: questionId, selected_option: option },
        { onConflict: "attempt_id,question_id" },
      );
  }, [attempt, submitted]);

  // ── Entregar prova ───────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!attempt || submitting) return;
    const answered = Object.keys(answers).length;
    if (answered < questions.length) {
      const ok = window.confirm(`Você respondeu ${answered} de ${questions.length} questões. Deseja entregar mesmo assim?`);
      if (!ok) return;
    }
    setSubmitting(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).rpc("submit_simulation_attempt", {
      p_attempt_id: attempt.id,
      p_elapsed_secs: 0, // elapsed calculado server-side pela função
    });
    if (error) { toast.error("Erro ao entregar a prova. Tente novamente."); setSubmitting(false); return; }
    toast.success("Prova entregue! Você já está no ranking.");
    setSubmitted(true);
    setSubmitting(false);
    // Recarregar attempt para pegar seal e score
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: updated } = await (supabase as any)
      .from("simulation_attempts")
      .select("id,status,submitted_at,score,correct_count,seal_c01")
      .eq("id", attempt.id)
      .single();
    if (updated) setAttempt(updated as AttemptRow);
  };

  // ── Chat por questão ─────────────────────────────────────────────────────
  const openChatFor = async (qId: string) => {
    setOpenChat(qId);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase as any)
      .from("question_chat")
      .select("id,content,created_at,profiles(full_name)")
      .eq("question_id", qId)
      .order("created_at");
    setChatMessages((data as ChatRow[] | null) ?? []);
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const sendChat = async () => {
    if (!chatInput.trim() || !openChat || !userId) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from("question_chat").insert({
      question_id: openChat,
      user_id: userId,
      content: chatInput.trim(),
    });
    setChatInput("");
    await openChatFor(openChat);
  };

  // ── Estados de carregamento / resultado ─────────────────────────────────
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <span className="font-mono text-xs uppercase tracking-widest text-primary animate-pulse">Carregando operação…</span>
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
        <AlertTriangle className="size-8 text-yellow-500" />
        <p className="font-mono text-sm text-muted-foreground">Este simulado ainda não tem questões cadastradas.</p>
        <Link to="/simulados" className="text-xs text-primary underline">Voltar ao arquivo</Link>
      </div>
    );
  }

  const q = questions[currentIdx]!;
  const answered = Object.keys(answers).filter(Boolean).length;

  // Folha de resposta com posições numéricas (position) como chave
  const answersForSheet: Record<string, string> = {};
  questions.forEach((qq) => { if (answers[qq.id]) answersForSheet[String(qq.position)] = answers[qq.id]!; });

  return (
    <div className="min-h-screen bg-zinc-950 text-foreground">
      {/* ── Topbar ── */}
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2">
          <Link to="/simulados/$id" params={{ id: sim.code }} className="flex items-center gap-1 text-xs text-zinc-400 hover:text-foreground">
            <ArrowLeft className="size-3" /> Dossiê
          </Link>
          <span className="font-mono text-xs text-zinc-700">|</span>
          <span className="flex-1 truncate font-mono text-xs uppercase tracking-widest text-primary">{sim.code} · {sim.title}</span>

          {/* Contagem regressiva */}
          {!past && sim.deadline_at && (
            <div className="flex items-center gap-1 font-mono text-xs tabular-nums text-yellow-500">
              <Clock className="size-3" /> {remaining}
            </div>
          )}
          {past && (
            <span className="font-mono text-[10px] uppercase text-zinc-500">Prazo encerrado</span>
          )}

          {/* Download folha de resposta */}
          <Button
            size="sm"
            variant="outline"
            className="gap-1 font-mono text-[10px] uppercase border-zinc-700 hover:bg-zinc-800"
            onClick={() => void downloadAnswerSheet(sim, answersForSheet)}
          >
            <Download className="size-3" /> Folha PDF
          </Button>

          {/* Entregar */}
          {!submitted && (
            <Button
              size="sm"
              className="gap-1 font-mono text-[10px] uppercase"
              onClick={() => void handleSubmit()}
              disabled={submitting}
            >
              <Send className="size-3" /> {submitting ? "Enviando…" : "Entregar prova"}
            </Button>
          )}
          {submitted && (
            <Button size="sm" variant="outline" asChild className="border-zinc-700 hover:bg-zinc-800">
              <Link to="/simulados/$id/prova" params={{ id: sim.code }} className="gap-1 font-mono text-[10px] uppercase">
                <Trophy className="size-3" /> Ranking
              </Link>
            </Button>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-6 grid gap-6 lg:grid-cols-[260px_1fr]">

        {/* ── Painel esquerdo: instruções + navegação ── */}
        <aside className="space-y-3">
          {/* Configuração do simulado */}
          <div className="rounded-md border border-zinc-800 bg-zinc-900 p-4 space-y-2.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-primary flex items-center gap-1">
              <FileText className="size-3" /> Configuração
            </span>
            {[
              ["Instituição", sim.institution],
              ["Cargo", sim.career],
              ["Banca", sim.board],
              ["Questões", String(sim.question_count)],
              ["Tempo", `${sim.duration_minutes} min`],
              ["Fase", sim.phase === "PRE_EDITAL" ? "Pré-edital" : "Pós-edital"],
              ["Prazo", formatDeadline(sim.deadline_at)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-2 border-b border-zinc-800/60 pb-1.5 last:border-0 last:pb-0">
                <span className="font-mono text-[10px] text-zinc-500 uppercase">{k}</span>
                <span className="font-mono text-[10px] text-right text-zinc-200">{v}</span>
              </div>
            ))}
          </div>

          {/* Resultado (após submit) */}
          {submitted && attempt && (
            <div className="rounded-md border border-primary/40 bg-primary/5 p-4 space-y-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-primary flex items-center gap-1">
                <CheckCircle2 className="size-3" /> Resultado
              </span>
              <div className="text-3xl font-black">{attempt.score?.toFixed(1) ?? "—"}%</div>
              <div className="font-mono text-[10px] text-zinc-400">
                {attempt.correct_count} corretas de {sim.question_count}
              </div>
              {attempt.seal_c01 && (
                <div className="flex items-center gap-1 text-yellow-500 font-mono text-[10px] border border-yellow-500/30 bg-yellow-500/10 px-2 py-1 rounded">
                  <Shield className="size-3" /> Selo C01 — entregue no prazo
                </div>
              )}
            </div>
          )}

          {/* Grade de navegação */}
          <div className="rounded-md border border-zinc-800 bg-zinc-900 p-3">
            <span className="mb-2 block font-mono text-[10px] uppercase tracking-widest text-zinc-500">
              {answered}/{questions.length} respondidas
            </span>
            <div className="grid grid-cols-5 gap-1">
              {questions.map((qq, i) => (
                <button
                  key={qq.id}
                  onClick={() => setCurrentIdx(i)}
                  className={cn(
                    "aspect-square rounded text-[9px] font-mono font-bold transition-all border",
                    i === currentIdx
                      ? "bg-primary text-primary-foreground border-primary"
                      : answers[qq.id]
                        ? "bg-primary/20 border-primary/40 text-primary"
                        : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-primary/50",
                  )}
                >
                  {qq.position}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* ── Questão ── */}
        <main className="space-y-4">
          {/* Cabeçalho da questão */}
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
              Questão {q.position} de {questions.length}
            </span>
            <div className="flex gap-2">
              <Button size="icon" variant="outline" disabled={currentIdx === 0} onClick={() => setCurrentIdx((i) => i - 1)} className="border-zinc-700 hover:bg-zinc-800">
                <ChevronLeft className="size-4" />
              </Button>
              <Button size="icon" variant="outline" disabled={currentIdx === questions.length - 1} onClick={() => setCurrentIdx((i) => i + 1)} className="border-zinc-700 hover:bg-zinc-800">
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>

          {/* Enunciado */}
          <div className="rounded-md border border-zinc-800 bg-zinc-900 p-6">
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-zinc-100">{q.statement}</p>
          </div>

          {/* Alternativas */}
          <div className="space-y-2">
            {(q.options as { key: string; text: string }[]).map((opt) => {
              const sel = answers[q.id] === opt.key;
              const correct = past && submitted && q.correct_option === opt.key;
              const wrong   = past && submitted && sel && q.correct_option !== opt.key;
              return (
                <button
                  key={opt.key}
                  disabled={submitted}
                  onClick={() => void markAnswer(q.id, opt.key)}
                  className={cn(
                    "w-full flex items-start gap-3 rounded-md border p-4 text-left text-sm transition-all",
                    correct ? "border-green-500 bg-green-500/10 text-green-400" :
                    wrong   ? "border-red-500 bg-red-500/10 text-red-400" :
                    sel     ? "border-primary bg-primary/10 shadow-[2px_2px_0_hsl(var(--primary)/0.3)]" :
                              "border-zinc-700 bg-zinc-900 hover:border-primary/50 hover:bg-zinc-800",
                  )}
                >
                  <span className={cn(
                    "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold",
                    correct ? "border-green-500 bg-green-500 text-white" :
                    wrong   ? "border-red-500 bg-red-500 text-white" :
                    sel     ? "border-primary bg-primary text-primary-foreground" :
                              "border-zinc-600 text-zinc-400",
                  )}>
                    {opt.key}
                  </span>
                  <span className="leading-relaxed text-zinc-200">{opt.text}</span>
                </button>
              );
            })}
          </div>

          {/* ── Comentário do professor (após deadline) ── */}
          {past && comments[q.id] && (
            <div className="rounded-md border border-primary/40 bg-primary/5 p-4 space-y-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-primary flex items-center gap-1">
                <Shield className="size-3" /> Comentário do professor
              </span>
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-zinc-200">{comments[q.id]!.content}</p>
            </div>
          )}

          {/* ── Chat dos alunos (após deadline) ── */}
          {past && (
            <div className="rounded-md border border-zinc-800 bg-zinc-900 overflow-hidden">
              <button
                className="w-full flex items-center gap-2 px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition-colors"
                onClick={() => openChat === q.id ? setOpenChat(null) : void openChatFor(q.id)}
              >
                <MessageSquare className="size-3" />
                Discussão dos alunos
              </button>
              {openChat === q.id && (
                <div className="border-t border-zinc-800">
                  <div className="max-h-72 overflow-y-auto space-y-3 p-4">
                    {chatMessages.length === 0 && (
                      <p className="font-mono text-[10px] text-zinc-500">Nenhuma mensagem ainda. Seja o primeiro!</p>
                    )}
                    {chatMessages.map((m) => (
                      <div key={m.id} className="space-y-0.5">
                        <span className="font-mono text-[9px] text-primary uppercase">
                          {m.profiles?.full_name ?? "Aluno"}
                        </span>
                        <p className="text-sm leading-relaxed text-zinc-200">{m.content}</p>
                      </div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>
                  <div className="flex gap-2 border-t border-zinc-800 p-3">
                    <input
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void sendChat(); } }}
                      placeholder="Sua dúvida ou comentário…"
                      className="flex-1 rounded border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs text-zinc-200 outline-none focus:border-primary placeholder:text-zinc-500"
                    />
                    <Button size="icon" onClick={() => void sendChat()}>
                      <Send className="size-3" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
