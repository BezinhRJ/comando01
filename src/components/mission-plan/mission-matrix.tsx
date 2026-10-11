import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, horizontalListSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AlertTriangle, Check, ExternalLink, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { MissionFormDialog } from "@/components/mission-plan/mission-form";
import { subjectTone } from "@/lib/covers";
import type { Mission } from "@/lib/mission-plans";
import { cn } from "@/lib/utils";

type ProgressRow = { mission_id: string; completed: boolean; studied_minutes: number };
type SourceRow = { mission_id: string; source_index: number; completed: boolean };
type NoteRow = { mission_id: string; note: string };

export function MissionMatrix({ missions, planId, userId, progress, sourceProgress, notes, onChange, canEdit }: {
  missions: Mission[]; planId: string; userId: string; progress: ProgressRow[]; sourceProgress: SourceRow[]; notes: NoteRow[]; onChange: () => void; canEdit: boolean;
}) {
  const [items, setItems] = useState(missions);
  const [editing, setEditing] = useState<Mission | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  useEffect(() => setItems(missions), [missions]);
  const completed = new Set(progress.filter((p) => p.completed).map((p) => p.mission_id));
  const pct = items.length ? Math.round((completed.size / items.length) * 100) : 0;
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  async function toggleMission(id: string, value: boolean) {
    const { error } = await supabase.from("mission_progress").upsert({ user_id: userId, mission_id: id, completed: value, completed_at: value ? new Date().toISOString() : null, updated_at: new Date().toISOString() }, { onConflict: "user_id,mission_id" });
    if (!error) await supabase.from("mission_calendar_events").update({ completed: value }).eq("user_id", userId).eq("mission_id", id);
    if (error) toast.error(error.message); else onChange();
  }
  async function toggleSource(id: string, index: number, value: boolean) {
    const { error } = await supabase.from("mission_source_progress").upsert({ user_id: userId, mission_id: id, source_index: index, completed: value, updated_at: new Date().toISOString() }, { onConflict: "user_id,mission_id,source_index" });
    if (error) toast.error(error.message); else onChange();
  }
  async function remove(m: Mission) {
    if (!confirm(`Excluir a missão "${m.title}"?`)) return;
    const { error } = await supabase.from("missions").delete().eq("id", m.id);
    if (error) toast.error("Não foi possível excluir.", { description: error.message }); else { toast.success("Missão excluída."); onChange(); }
  }
  async function handleDragEnd(e: DragEndEvent) {
    if (!e.over || e.active.id === e.over.id) return;
    const from = items.findIndex((i) => i.id === e.active.id), to = items.findIndex((i) => i.id === e.over!.id);
    const next = arrayMove(items, from, to);
    setItems(next);
    const results = await Promise.all(next.map((m, idx) => supabase.from("missions").update({ position: idx }).eq("id", m.id)));
    if (results.some((r) => r.error)) toast.error("Falha ao salvar a nova ordem.");
    onChange();
  }

  return (
    <div>
      <div className="ops-panel mb-4 p-5">
        <div className="mb-2 flex justify-between text-xs"><b className="font-display text-base uppercase tracking-wide">{completed.size} de {items.length} missões concluídas</b><span className="font-mono text-primary">{pct}%</span></div>
        <Progress value={pct} />
        {canEdit && <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-subtle">Arraste os cards para reorganizar a ordem das missões.</p>}
      </div>
      <div className="overflow-x-auto pb-3">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={items.map((i) => i.id)} strategy={horizontalListSortingStrategy}>
            <div className="flex gap-3" style={{ minWidth: "min-content" }}>
              {items.map((m, idx) => (
                <MissionCard key={m.id} mission={m} index={idx + 1} done={completed.has(m.id)} canEdit={canEdit} userId={userId}
                  sourceDone={(i) => sourceProgress.some((p) => p.mission_id === m.id && p.source_index === i && p.completed)}
                  note={notes.find((n) => n.mission_id === m.id)?.note ?? ""}
                  onToggle={(v) => toggleMission(m.id, v)} onToggleSource={(i, v) => toggleSource(m.id, i, v)}
                  onEdit={() => { setEditing(m); setFormOpen(true); }} onDelete={() => remove(m)} />
              ))}
              {canEdit && (
                <button type="button" onClick={() => { setEditing(null); setFormOpen(true); }}
                  className="flex min-h-[340px] w-[240px] shrink-0 flex-col items-center justify-center gap-2 border-2 border-dashed border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-primary">
                  <Plus className="size-6" /><span className="font-mono text-[10px] uppercase tracking-widest">Adicionar missão</span>
                </button>
              )}
            </div>
          </SortableContext>
        </DndContext>
      </div>
      {items.length === 0 && !canEdit && <div className="border border-dashed border-border p-12 text-center text-muted-foreground">Este plano ainda não tem missões.</div>}
      <MissionFormDialog open={formOpen} onOpenChange={setFormOpen} planId={planId} editing={editing} nextPosition={items.length} onSaved={onChange} />
    </div>
  );
}

function MissionCard({ mission, index, done, canEdit, userId, sourceDone, note, onToggle, onToggleSource, onEdit, onDelete }: {
  mission: Mission; index: number; done: boolean; canEdit: boolean; userId: string; sourceDone: (i: number) => boolean; note: string;
  onToggle: (v: boolean) => void; onToggleSource: (i: number, v: boolean) => void; onEdit: () => void; onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: mission.id, disabled: !canEdit });
  const tone = subjectTone(mission.subject?.name);
  const [text, setText] = useState(note);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => setText(note), [note]);
  function onNote(v: string) {
    setText(v);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const { error } = await supabase.from("mission_notes").upsert({ user_id: userId, mission_id: mission.id, note: v, updated_at: new Date().toISOString() }, { onConflict: "user_id,mission_id" });
      if (error) toast.error("Erro ao salvar nota.");
    }, 800);
  }
  return (
    <article ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, borderTopColor: tone }}
      className={cn("flex w-[280px] shrink-0 flex-col border border-t-4 border-border bg-card", done && "opacity-70", isDragging && "z-20 shadow-2xl ring-1 ring-primary")}>
      <header className="flex items-start gap-2 border-b border-border p-3">
        {canEdit && <button type="button" {...attributes} {...listeners} aria-label="Arrastar missão" className="mt-0.5 cursor-grab text-subtle hover:text-foreground active:cursor-grabbing"><GripVertical className="size-4" /></button>}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2"><span className="font-mono text-[10px] text-subtle">{String(index).padStart(2, "0")}</span><span className="truncate font-mono text-[10px] uppercase tracking-widest" style={{ color: tone }}>{mission.subject?.name ?? "Geral"}</span></div>
          <h3 className={cn("mt-1 font-display text-lg font-bold uppercase leading-tight", done && "line-through")}>{mission.title}</h3>
          <span className="font-mono text-[10px] text-muted-foreground">{(mission.estimated_minutes / 60).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}h · {mission.code}</span>
        </div>
        <button type="button" onClick={() => onToggle(!done)} aria-label={done ? "Marcar como pendente" : "Concluir missão"}
          className={cn("grid size-7 shrink-0 place-items-center border transition-colors", done ? "border-success bg-success/15 text-success" : "border-border hover:border-primary")}>{done && <Check className="size-4" />}</button>
      </header>
      <div className="flex-1 space-y-3 p-3 text-xs">
        {mission.sources.length > 0 && <div className="space-y-1.5">{mission.sources.map((s, i) => (
          <label key={i} className="flex items-start gap-2"><Checkbox checked={sourceDone(i)} onCheckedChange={(v) => onToggleSource(i, v === true)} className="mt-0.5" />
            <span className="min-w-0 flex-1"><b className="font-mono text-[11px]">{s.label}</b> <span className="text-muted-foreground">{s.description}</span></span>
            {s.url && <a href={s.url} target="_blank" rel="noreferrer" aria-label={`Abrir ${s.label}`} className="text-primary"><ExternalLink className="size-3.5" /></a>}</label>))}</div>}
        {mission.doctrine.length > 0 && <div><span className="label-ops">Doutrina</span><ul className="mt-1 space-y-0.5 text-muted-foreground">{mission.doctrine.map((d) => <li key={d}>· {d}</li>)}</ul></div>}
        {mission.attention && <div className="flex gap-2 border-l-2 border-warning bg-warning/10 p-2 text-warning"><AlertTriangle className="size-3.5 shrink-0" />{mission.attention}</div>}
        <Textarea value={text} onChange={(e) => onNote(e.target.value)} placeholder="Nota operacional..." className="min-h-16 text-xs" />
      </div>
      {canEdit && <footer className="flex justify-end gap-1 border-t border-border p-2">
        <button type="button" onClick={onEdit} aria-label="Editar missão" className="p-1.5 text-muted-foreground hover:text-foreground"><Pencil className="size-3.5" /></button>
        <button type="button" onClick={onDelete} aria-label="Excluir missão" className="p-1.5 text-muted-foreground hover:text-destructive"><Trash2 className="size-3.5" /></button>
      </footer>}
    </article>
  );
}
