import { Check, ChevronDown, ChevronRight, ExternalLink, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Progress } from "@/components/ui/progress";
import { MissionFormDialog } from "@/components/mission-plan/mission-form";
import { subjectTone } from "@/lib/covers";
import type { Mission } from "@/lib/mission-plans";
import { cn } from "@/lib/utils";

type ProgressRow = { mission_id: string; completed: boolean; studied_minutes: number };
type SourceRow = { mission_id: string; source_index: number; completed: boolean };
type NoteRow = { mission_id: string; note: string };

/** Agrupa missões por disciplina (subject). */
function groupBySubject(missions: Mission[]) {
  const map = new Map<string, { label: string; missions: Mission[] }>();
  for (const m of missions) {
    const key = m.subject_id ?? "__geral__";
    const label = m.subject?.name ?? "Geral";
    if (!map.has(key)) map.set(key, { label, missions: [] });
    map.get(key)!.missions.push(m);
  }
  return Array.from(map.entries()).map(([key, v]) => ({ key, ...v }));
}

export function MissionMatrix({ missions, planId, userId, progress, sourceProgress, notes, onChange, canEdit }: {
  missions: Mission[]; planId: string; userId: string; progress: ProgressRow[]; sourceProgress: SourceRow[]; notes: NoteRow[]; onChange: () => void; canEdit: boolean;
}) {
  const [editing, setEditing] = useState<Mission | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set());

  const completed = new Set(progress.filter((p) => p.completed).map((p) => p.mission_id));
  const pct = missions.length ? Math.round((completed.size / missions.length) * 100) : 0;
  const groups = groupBySubject(missions);

  // Open all groups by default
  useEffect(() => {
    setOpenGroups(new Set(groups.map((g) => g.key)));
  }, [missions.length]);

  function toggleGroup(key: string) {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }

  async function toggleMission(id: string, value: boolean) {
    const { error } = await supabase.from("mission_progress").upsert(
      { user_id: userId, mission_id: id, completed: value, completed_at: value ? new Date().toISOString() : null, updated_at: new Date().toISOString() },
      { onConflict: "user_id,mission_id" }
    );
    if (!error) await supabase.from("mission_calendar_events").update({ completed: value }).eq("user_id", userId).eq("mission_id", id);
    if (error) toast.error(error.message); else onChange();
  }

  async function toggleSource(missionId: string, index: number, value: boolean) {
    const { error } = await supabase.from("mission_source_progress").upsert(
      { user_id: userId, mission_id: missionId, source_index: index, completed: value, updated_at: new Date().toISOString() },
      { onConflict: "user_id,mission_id,source_index" }
    );
    if (error) toast.error(error.message); else onChange();
  }

  async function removeMission(m: Mission) {
    if (!confirm(`Excluir o tópico "${m.title}"?`)) return;
    const { error } = await supabase.from("missions").delete().eq("id", m.id);
    if (error) toast.error("Não foi possível excluir.", { description: error.message });
    else { toast.success("Tópico excluído."); onChange(); }
  }

  return (
    <div>
      {/* ── Barra de progresso ── */}
      <div className="mb-5 rounded-md border border-zinc-800 bg-zinc-900 p-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-display text-sm font-bold uppercase tracking-wide">
            {completed.size}/{missions.length} tópicos concluídos
          </span>
          <span className="font-mono text-xs text-primary">{pct}%</span>
        </div>
        <Progress value={pct} />
        {canEdit && (
          <p className="mt-2 font-mono text-[9px] uppercase tracking-widest text-zinc-600">
            Marque cada tópico conforme o estudo for concluído — o progresso é salvo automaticamente.
          </p>
        )}
      </div>

      {/* ── Lista estilo edital ── */}
      <div className="space-y-3">
        {groups.map((group, gi) => {
          const tone = subjectTone(group.label);
          const groupDone = group.missions.filter((m) => completed.has(m.id)).length;
          const groupPct = group.missions.length ? Math.round((groupDone / group.missions.length) * 100) : 0;
          const isOpen = openGroups.has(group.key);

          return (
            <div key={group.key} className="overflow-hidden rounded-md border border-zinc-800 bg-zinc-900">
              {/* Cabeçalho da disciplina */}
              <button
                type="button"
                onClick={() => toggleGroup(group.key)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-zinc-800/50"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] text-zinc-500">
                    {String(gi + 1).padStart(2, "0")}
                  </span>
                  <div
                    className="h-5 w-0.5"
                    style={{ backgroundColor: tone }}
                  />
                  <div>
                    <span
                      className="font-display text-base font-bold uppercase tracking-wide"
                      style={{ color: tone }}
                    >
                      {group.label}
                    </span>
                    <span className="ml-3 font-mono text-[10px] text-zinc-500">
                      {group.missions.length} tópico{group.missions.length !== 1 ? "s" : ""} · {groupDone} concluído{groupDone !== 1 ? "s" : ""} · {groupPct}%
                    </span>
                  </div>
                </div>
                {isOpen
                  ? <ChevronDown className="size-4 shrink-0 text-zinc-500" />
                  : <ChevronRight className="size-4 shrink-0 text-zinc-500" />}
              </button>

              {/* Lista de tópicos */}
              {isOpen && (
                <div className="border-t border-zinc-800">
                  {group.missions.map((m, mi) => {
                    const done = completed.has(m.id);
                    const srcDone = (i: number) =>
                      sourceProgress.some((p) => p.mission_id === m.id && p.source_index === i && p.completed);

                    return (
                      <TopicRow
                        key={m.id}
                        mission={m}
                        index={mi + 1}
                        done={done}
                        canEdit={canEdit}
                        srcDone={srcDone}
                        onToggle={(v) => void toggleMission(m.id, v)}
                        onToggleSource={(i, v) => void toggleSource(m.id, i, v)}
                        onEdit={() => { setEditing(m); setFormOpen(true); }}
                        onDelete={() => void removeMission(m)}
                      />
                    );
                  })}

                  {/* Adicionar tópico */}
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => { setEditing(null); setFormOpen(true); }}
                      className="flex w-full items-center gap-2 border-t border-dashed border-zinc-700 px-5 py-3 text-left font-mono text-[10px] uppercase tracking-widest text-zinc-600 transition-colors hover:text-primary"
                    >
                      <Plus className="size-3" /> Adicionar tópico
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Nova disciplina / missão */}
        {canEdit && (
          <button
            type="button"
            onClick={() => { setEditing(null); setFormOpen(true); }}
            className="flex w-full items-center justify-center gap-2 rounded-md border-2 border-dashed border-zinc-700 py-4 font-mono text-[10px] uppercase tracking-widest text-zinc-600 transition-colors hover:border-primary hover:text-primary"
          >
            <Plus className="size-3.5" /> Adicionar tópico ao edital
          </button>
        )}

        {missions.length === 0 && !canEdit && (
          <div className="border border-dashed border-zinc-700 p-12 text-center font-mono text-[10px] uppercase tracking-widest text-zinc-600">
            Este plano ainda não tem tópicos cadastrados.
          </div>
        )}
      </div>

      <MissionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        planId={planId}
        editing={editing}
        nextPosition={missions.length}
        onSaved={onChange}
      />
    </div>
  );
}

// ─── Linha de tópico do edital ────────────────────────────────────────────────

function TopicRow({ mission, index, done, canEdit, srcDone, onToggle, onToggleSource, onEdit, onDelete }: {
  mission: Mission; index: number; done: boolean; canEdit: boolean;
  srcDone: (i: number) => boolean;
  onToggle: (v: boolean) => void;
  onToggleSource: (i: number, v: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasSources = mission.sources.length > 0;
  const srcCount = mission.sources.length;
  const srcDoneCount = mission.sources.filter((_, i) => srcDone(i)).length;

  return (
    <div className={cn(
      "border-b border-zinc-800 last:border-b-0",
      done && "bg-zinc-900/40"
    )}>
      {/* Linha principal do tópico */}
      <div className="flex items-start gap-3 px-5 py-3">
        {/* Número */}
        <span className="mt-0.5 w-6 shrink-0 font-mono text-[9px] text-zinc-600">
          {String(index).padStart(2, "0")}
        </span>

        {/* Checkbox de conclusão */}
        <button
          type="button"
          onClick={() => onToggle(!done)}
          aria-label={done ? "Marcar como pendente" : "Marcar como concluído"}
          className={cn(
            "mt-0.5 grid size-5 shrink-0 place-items-center border transition-colors",
            done
              ? "border-primary bg-primary/20 text-primary"
              : "border-zinc-600 hover:border-primary"
          )}
        >
          {done && <Check className="size-3" />}
        </button>

        {/* Conteúdo */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className={cn(
                "font-mono text-[11px] leading-snug text-zinc-200",
                done && "line-through text-zinc-500"
              )}>
                {mission.title}
              </p>
              {mission.description && (
                <p className="mt-0.5 font-mono text-[9px] leading-relaxed text-zinc-600 line-clamp-2">
                  {mission.description}
                </p>
              )}
              {/* Info da fonte */}
              {hasSources && (
                <div className="mt-1 flex items-center gap-2">
                  <span className="font-mono text-[9px] text-zinc-600">
                    {srcDoneCount}/{srcCount} fonte{srcCount !== 1 ? "s" : ""} concluída{srcCount !== 1 ? "s" : ""}
                  </span>
                  {mission.attention && (
                    <span className="font-mono text-[9px] text-amber-500">⚠ {mission.attention}</span>
                  )}
                </div>
              )}
            </div>

            {/* Ações */}
            <div className="flex shrink-0 items-center gap-1">
              {/* Tempo estimado */}
              <span className="font-mono text-[9px] text-zinc-600">
                {mission.estimated_minutes >= 60
                  ? `${Math.round(mission.estimated_minutes / 60)}h`
                  : `${mission.estimated_minutes}min`}
              </span>

              {/* Expandir fontes */}
              {hasSources && (
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  className="ml-1 p-1 text-zinc-500 hover:text-zinc-200 transition-colors"
                  title="Ver fontes"
                >
                  {expanded
                    ? <ChevronDown className="size-3.5" />
                    : <ChevronRight className="size-3.5" />}
                </button>
              )}

              {canEdit && (
                <button
                  type="button"
                  onClick={onDelete}
                  className="p-1 text-zinc-700 hover:text-red-400 transition-colors"
                  title="Excluir tópico"
                >
                  <Trash2 className="size-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fontes (expandidas) */}
      {expanded && hasSources && (
        <div className="border-t border-zinc-800/60 bg-zinc-950/40 px-14 py-3 space-y-2">
          {mission.sources.map((s, i) => (
            <label key={i} className="flex items-start gap-2.5 cursor-pointer">
              <button
                type="button"
                onClick={() => onToggleSource(i, !srcDone(i))}
                className={cn(
                  "mt-0.5 grid size-4 shrink-0 place-items-center border transition-colors",
                  srcDone(i)
                    ? "border-green-500/60 bg-green-500/15 text-green-400"
                    : "border-zinc-700 hover:border-zinc-500"
                )}
              >
                {srcDone(i) && <Check className="size-2.5" />}
              </button>
              <div className="flex-1 min-w-0">
                <span className={cn(
                  "font-mono text-[10px] text-zinc-400",
                  srcDone(i) && "line-through text-zinc-600"
                )}>
                  <b className="text-zinc-300">{s.label}</b>
                  {s.description && <span className="text-zinc-500"> — {s.description}</span>}
                </span>
              </div>
              {s.url && (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 text-primary hover:text-white transition-colors"
                  title={`Abrir ${s.label}`}
                >
                  <ExternalLink className="size-3" />
                </a>
              )}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
