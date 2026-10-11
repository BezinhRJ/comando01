import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Mission, MissionSource } from "@/lib/mission-plans";

type Subject = { id: string; name: string };
const NONE = "__none";

export function MissionFormDialog({ open, onOpenChange, planId, editing, nextPosition, onSaved }: {
  open: boolean; onOpenChange: (v: boolean) => void; planId: string; editing: Mission | null; nextPosition: number; onSaved: () => void;
}) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectId, setSubjectId] = useState(NONE);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [hours, setHours] = useState(1);
  const [sources, setSources] = useState<MissionSource[]>([{ label: "", description: "" }]);
  const [doctrine, setDoctrine] = useState("");
  const [attention, setAttention] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { void supabase.from("subjects").select("id,name").order("display_order").then(({ data }) => setSubjects(data ?? [])); }, []);
  useEffect(() => {
    if (!open) return;
    setSubjectId(editing?.subject_id ?? NONE);
    setTitle(editing?.title ?? "");
    setDescription(editing?.description ?? "");
    setHours(editing ? Math.round((editing.estimated_minutes / 60) * 4) / 4 : 1);
    setSources(editing?.sources.length ? editing.sources.map((s) => ({ ...s })) : [{ label: "", description: "" }]);
    setDoctrine(editing?.doctrine.join("\n") ?? "");
    setAttention(editing?.attention ?? "");
  }, [open, editing]);

  const setSource = (i: number, key: keyof MissionSource, value: string) => setSources((list) => list.map((s, idx) => (idx === i ? { ...s, [key]: value } : s)));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { toast.error("Informe o assunto da missão."); return; }
    setBusy(true);
    const cleanSources = sources.filter((s) => s.label.trim() || s.description.trim()).map((s) => (s.url?.trim() ? { label: s.label.trim() || "Fonte", description: s.description.trim(), url: s.url.trim() } : { label: s.label.trim() || "Fonte", description: s.description.trim() }));
    const payload = {
      plan_id: planId, subject_id: subjectId === NONE ? null : subjectId, title: title.trim(), description: description.trim(),
      estimated_minutes: Math.max(15, Math.round(hours * 60)), sources: cleanSources,
      doctrine: doctrine.split("\n").map((d) => d.trim()).filter(Boolean), attention: attention.trim() || null, updated_at: new Date().toISOString(),
    };
    const { error } = editing
      ? await supabase.from("missions").update(payload).eq("id", editing.id)
      : await supabase.from("missions").insert({ ...payload, code: `MIS-${String(nextPosition + 1).padStart(2, "0")}-${Date.now().toString(36).slice(-3).toUpperCase()}`, position: nextPosition });
    setBusy(false);
    if (error) { toast.error("Não foi possível salvar a missão.", { description: error.message }); return; }
    toast.success(editing ? "Missão atualizada." : "Missão adicionada à matriz.");
    onOpenChange(false); onSaved();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl uppercase">{editing ? "Editar missão" : "Nova missão"}</DialogTitle>
          <DialogDescription>Defina disciplina, assunto, carga e materiais da missão.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-[1fr_1.4fr_120px]">
            <div><Label>Disciplina</Label>
              <Select value={subjectId} onValueChange={setSubjectId}><SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value={NONE}>Geral</SelectItem>{subjects.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select></div>
            <div><Label htmlFor="mf-title">Assunto</Label><Input id="mf-title" className="mt-2" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Crimes contra a administração" /></div>
            <div><Label htmlFor="mf-hours">Horas</Label><Input id="mf-hours" className="mt-2" type="number" min="0.25" step="0.25" value={hours} onChange={(e) => setHours(Number(e.target.value))} /></div>
          </div>
          <div><Label htmlFor="mf-desc">Descrição</Label><Textarea id="mf-desc" className="mt-2" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          <div>
            <div className="flex items-center justify-between"><span className="label-ops">Fontes // materiais</span><Button type="button" size="sm" variant="outline" onClick={() => setSources((l) => [...l, { label: "", description: "" }])}><Plus />Fonte</Button></div>
            <div className="mt-2 space-y-2">{sources.map((s, i) => (
              <div key={i} className="grid gap-2 border border-border bg-background p-2 sm:grid-cols-[110px_1fr_1fr_auto]">
                <Input aria-label="Sigla" placeholder="Sigla" value={s.label} onChange={(e) => setSource(i, "label", e.target.value)} />
                <Input aria-label="Descrição da fonte" placeholder="Descrição (ex.: arts. 312 a 327)" value={s.description} onChange={(e) => setSource(i, "description", e.target.value)} />
                <Input aria-label="Link" placeholder="Link (opcional)" value={s.url ?? ""} onChange={(e) => setSource(i, "url", e.target.value)} />
                <Button type="button" size="icon" variant="ghost" aria-label="Remover fonte" onClick={() => setSources((l) => l.filter((_, idx) => idx !== i))}><Trash2 /></Button>
              </div>))}</div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="mf-doc">Doutrina (um ponto por linha)</Label><Textarea id="mf-doc" className="mt-2 min-h-24" value={doctrine} onChange={(e) => setDoctrine(e.target.value)} /></div>
            <div><Label htmlFor="mf-att">Atenção</Label><Textarea id="mf-att" className="mt-2 min-h-24" value={attention} onChange={(e) => setAttention(e.target.value)} placeholder="Pegadinhas e pontos mais cobrados" /></div>
          </div>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button><Button type="submit" disabled={busy}>{busy ? "Salvando..." : editing ? "Salvar alterações" : "Adicionar missão"}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
