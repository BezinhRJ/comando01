import { addDays, addMonths, differenceInCalendarDays, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, parseISO, startOfMonth, startOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarDays, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { subjectTone } from "@/lib/covers";
import type { Mission } from "@/lib/mission-plans";
import { isoDate, nextStudyDay } from "@/lib/mission-plans";
import { cn } from "@/lib/utils";

type Event = { id: string; mission_id: string | null; subject_id: string | null; title: string; scheduled_date: string; completed: boolean; is_review: boolean };

export function MissionCalendar({ events, missions, userId, planId, onChange }: { events: Event[]; missions: Mission[]; userId: string; planId: string; onChange: () => void }) {
  const [month, setMonth] = useState(new Date());
  const [hours, setHours] = useState(3);
  const [detail, setDetail] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const today = new Date();
  const byMission = useMemo(() => new Map(missions.map((m) => [m.id, m])), [missions]);
  const days = useMemo(() => { const out: Date[] = []; let d = startOfWeek(startOfMonth(month)); const end = endOfWeek(endOfMonth(month)); while (d <= end) { out.push(d); d = addDays(d, 1); } return out; }, [month]);
  const byDay = useMemo(() => { const map = new Map<string, Event[]>(); events.forEach((e) => map.set(e.scheduled_date, [...(map.get(e.scheduled_date) ?? []), e])); return map; }, [events]);
  const lateCount = events.filter((e) => !e.completed && differenceInCalendarDays(today, parseISO(e.scheduled_date)) > 0).length;
  const reviewCount = events.filter((e) => e.is_review && !e.completed).length;
  const toneOf = (e: Event) => subjectTone(e.mission_id ? byMission.get(e.mission_id)?.subject?.name : null);

  async function distribute() {
    const done = new Set(events.filter((e) => e.completed && e.mission_id).map((e) => e.mission_id));
    const pending = missions.filter((m) => !done.has(m.id));
    if (!pending.length) { toast.info("Não há missões pendentes para distribuir."); return; }
    await supabase.from("mission_calendar_events").delete().eq("user_id", userId).eq("plan_id", planId).eq("completed", false);
    let cursor = new Date(); if (cursor.getDay() === 0) cursor = nextStudyDay(cursor);
    let used = 0; const rows = [];
    for (const m of pending) {
      const duration = Math.max(m.estimated_minutes / 60, 0.25);
      if (used > 0 && used + duration > hours) { cursor = nextStudyDay(cursor); used = 0; }
      rows.push({ user_id: userId, plan_id: planId, mission_id: m.id, subject_id: m.subject_id, title: m.title, scheduled_date: isoDate(cursor) });
      used += duration; if (used >= hours) { cursor = nextStudyDay(cursor); used = 0; }
    }
    const { error } = await supabase.from("mission_calendar_events").insert(rows);
    if (error) toast.error(error.message); else { toast.success("Missões distribuídas no calendário."); onChange(); }
  }
  async function shift(delta: number) {
    const pending = events.filter((e) => !e.completed);
    await Promise.all(pending.map((e) => { let d = addDays(parseISO(e.scheduled_date), delta); if (d.getDay() === 0) d = addDays(d, delta > 0 ? 1 : -1); return supabase.from("mission_calendar_events").update({ scheduled_date: isoDate(d) }).eq("id", e.id); }));
    onChange();
  }
  async function move(id: string, date: string) {
    const e = events.find((x) => x.id === id); if (!e || e.completed || e.scheduled_date === date) return;
    const { error } = await supabase.from("mission_calendar_events").update({ scheduled_date: date }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success(`Missão reagendada para ${format(parseISO(date), "dd/MM")}.`); onChange(); }
  }
  async function toggle(e: Event) {
    await supabase.from("mission_calendar_events").update({ completed: !e.completed }).eq("id", e.id);
    if (e.mission_id) await supabase.from("mission_progress").upsert({ user_id: userId, mission_id: e.mission_id, completed: !e.completed, completed_at: !e.completed ? new Date().toISOString() : null, updated_at: new Date().toISOString() }, { onConflict: "user_id,mission_id" });
    onChange();
  }
  async function clear() {
    if (!confirm("Remover todas as missões pendentes da agenda?")) return;
    const { error } = await supabase.from("mission_calendar_events").delete().eq("user_id", userId).eq("plan_id", planId).eq("completed", false);
    if (error) toast.error(error.message); else { toast.success("Pendências removidas da agenda."); onChange(); }
  }

  const detailEvents = detail ? byDay.get(detail) ?? [] : [];
  return (
    <div>
      <div className="ops-panel mb-3 flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex items-center gap-2">
          <Button size="icon" variant="outline" aria-label="Mês anterior" onClick={() => setMonth((v) => addMonths(v, -1))}><ChevronLeft /></Button>
          <strong className="min-w-44 text-center font-display text-lg uppercase tracking-wide">{format(month, "MMMM 'de' yyyy", { locale: ptBR })}</strong>
          <Button size="icon" variant="outline" aria-label="Próximo mês" onClick={() => setMonth((v) => addMonths(v, 1))}><ChevronRight /></Button>
          <Button size="sm" variant="ghost" onClick={() => setMonth(new Date())}>Hoje</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {lateCount > 0 && <span className="border border-destructive/60 bg-destructive/10 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-destructive">{lateCount} atrasadas</span>}
          {reviewCount > 0 && <span className="border border-warning/60 bg-warning/10 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-warning">{reviewCount} reforço</span>}
          <Button size="sm" variant="outline" onClick={() => shift(-1)}>−1d</Button>
          <Button size="sm" variant="outline" onClick={() => shift(1)}>+1d</Button>
          <Button size="sm" variant="outline" onClick={() => shift(7)}>+7d</Button>
          <Input className="w-20" type="number" min="0.5" max="24" step="0.5" value={hours} onChange={(e) => setHours(Number(e.target.value))} aria-label="Horas por dia" />
          <Button size="sm" onClick={distribute}>Distribuir</Button>
          <Button size="icon" variant="outline" aria-label="Limpar pendências" onClick={clear}><Trash2 /></Button>
        </div>
      </div>
      {events.length === 0 && <div className="mb-3 border border-dashed border-border p-6 text-center text-sm text-muted-foreground"><CalendarDays className="mx-auto mb-2" />Defina suas horas por dia e clique em “Distribuir” para montar a agenda.</div>}
      <div className="overflow-x-auto">
        <div className="min-w-[820px]">
          <div className="mb-1 grid grid-cols-7 gap-2 text-center font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => <span key={d}>{d}</span>)}</div>
          <div className="grid grid-cols-7 gap-2">
            {days.map((day) => {
              const key = isoDate(day); const list = byDay.get(key) ?? []; const isToday = isSameDay(day, today);
              return (
                <div key={key} role="button" tabIndex={0} onClick={() => list.length && setDetail(key)} onKeyDown={(e) => e.key === "Enter" && list.length && setDetail(key)}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(key); }} onDragLeave={() => setDragOver(null)}
                  onDrop={(e) => { e.preventDefault(); setDragOver(null); void move(e.dataTransfer.getData("text/plain"), key); }}
                  className={cn("relative min-h-[118px] border p-2 text-left transition-colors", isSameMonth(day, month) ? "border-border bg-card" : "border-border/40 bg-background/40 text-muted-foreground", dragOver === key && "border-primary bg-primary/10", list.length > 0 && "cursor-pointer hover:border-foreground/30")}>
                  <span className={cn("inline-grid size-6 place-items-center font-mono text-[11px]", isToday && "bg-primary text-primary-foreground")}>{format(day, "d")}</span>
                  <div className="mt-1 space-y-1">
                    {list.slice(0, 3).map((e) => {
                      const late = !e.completed && differenceInCalendarDays(today, parseISO(e.scheduled_date)) > 0;
                      return (
                        <div key={e.id} draggable={!e.completed} onClick={(ev) => ev.stopPropagation()}
                          onDragStart={(ev) => { ev.dataTransfer.setData("text/plain", e.id); ev.dataTransfer.effectAllowed = "move"; }}
                          title={e.title} style={{ borderLeftColor: e.completed ? undefined : toneOf(e) }}
                          className={cn("truncate border-l-2 bg-background px-1.5 py-1 text-[10px] leading-tight", e.completed ? "border-success text-success line-through" : "cursor-grab", late && "text-destructive", e.is_review && !e.completed && "bg-warning/10")}>
                          {e.is_review && "REFORÇO · "}{e.title}
                        </div>
                      );
                    })}
                    {list.length > 3 && <span className="font-mono text-[10px] text-muted-foreground">+{list.length - 3} missões</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Dialog open={detail !== null} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl uppercase">{detail && format(parseISO(detail), "EEEE, dd 'de' MMMM", { locale: ptBR })}</DialogTitle>
            <DialogDescription>{detailEvents.length} missões agendadas</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {detailEvents.map((e) => {
              const m = e.mission_id ? byMission.get(e.mission_id) : undefined;
              const lateDays = differenceInCalendarDays(today, parseISO(e.scheduled_date));
              const status = e.completed ? { t: "Concluída", c: "text-success" } : lateDays >= 1 ? { t: `Atrasada ${lateDays} ${lateDays === 1 ? "dia" : "dias"}`, c: lateDays >= 4 ? "text-destructive" : "text-warning" } : { t: "Pendente", c: "text-muted-foreground" };
              return (
                <div key={e.id} className="border border-l-4 border-border bg-background p-3" style={{ borderLeftColor: toneOf(e) }}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0"><span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{m?.subject?.name ?? "Geral"}{e.is_review && " · Reforço"}</span><p className="font-semibold">{e.title}</p></div>
                    <span className={cn("shrink-0 font-mono text-[10px] uppercase", status.c)}>{status.t}</span>
                  </div>
                  {m && m.sources.length > 0 && <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">{m.sources.map((s, i) => <li key={i}><b className="font-mono text-foreground">{s.label}</b> {s.description}</li>)}</ul>}
                  <Button size="sm" variant={e.completed ? "outline" : "default"} className="mt-3" onClick={() => toggle(e)}>{e.completed ? "Reabrir" : "Concluir"}</Button>
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
