import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { parseWikilinks } from "./wikilinks";

export type Note = Tables<"cv_notes">;
export type Folder = Tables<"cv_folders">;
export const NOTE_COLS = "id,user_id,folder_id,code,title,content,subject,board,career,status,tags,properties,pinned,created_at,updated_at";

export async function uid() { const { data } = await supabase.auth.getUser(); return data.user?.id ?? null; }

export async function ensureInbox(userId: string): Promise<Folder> {
  const { data } = await supabase.from("cv_folders").select("*").eq("user_id", userId).eq("is_inbox", true).maybeSingle();
  if (data) return data;
  const { data: created, error } = await supabase.from("cv_folders").insert({ user_id: userId, name: "ENTRADA", is_inbox: true }).select("*").single();
  if (error) throw error;
  return created;
}

export async function quickCapture(text: string) {
  const userId = await uid(); if (!userId) throw new Error("Sessão expirada");
  const inbox = await ensureInbox(userId);
  const title = text.split("\n")[0]!.slice(0, 80) || "Captura rápida";
  const { error } = await supabase.from("cv_notes").insert({ user_id: userId, folder_id: inbox.id, title, content: text });
  if (error) throw error;
  await markStep("captura");
}

/** Rebuilds outgoing links for a note and keeps the last 30 versions. */
export async function syncAfterSave(note: Pick<Note, "id" | "user_id" | "title" | "content">, all: Pick<Note, "id" | "title">[]) {
  const byTitle = new Map(all.map((n) => [n.title.toLowerCase(), n.id]));
  const links = parseWikilinks(note.content).map((l) => ({ user_id: note.user_id, source_id: note.id, target_id: l.module ? null : byTitle.get(l.title.toLowerCase()) ?? null, target_title: l.module ? `${l.module}/${l.title}` : l.title, kind: l.module ? "module" : l.embed ? "embed" : "link" }));
  await supabase.from("cv_links").delete().eq("source_id", note.id);
  if (links.length) await supabase.from("cv_links").insert(links);
  if (links.length) await markStep("link");
  await supabase.from("cv_versions").insert({ user_id: note.user_id, note_id: note.id, title: note.title, content: note.content });
  const { data: vs } = await supabase.from("cv_versions").select("id").eq("note_id", note.id).order("created_at", { ascending: false });
  const old = (vs ?? []).slice(30).map((v) => v.id);
  if (old.length) await supabase.from("cv_versions").delete().in("id", old);
}

export const onboardingSteps = [
  { key: "dossie", label: "Criar seu primeiro dossiê" },
  { key: "protocolo", label: "Usar um protocolo padrão" },
  { key: "link", label: "Conectar dois dossiês com [[ ]]" },
  { key: "captura", label: "Fazer uma captura rápida (Alt+N)" },
  { key: "busca", label: "Buscar no arquivo (Ctrl+K)" },
] as const;

export async function markStep(key: string) {
  const userId = await uid(); if (!userId) return;
  const { data } = await supabase.from("cv_onboarding").select("steps").eq("user_id", userId).maybeSingle();
  const steps = { ...((data?.steps as Record<string, boolean>) ?? {}), [key]: true };
  const done = onboardingSteps.every((s) => steps[s.key]);
  await supabase.from("cv_onboarding").upsert({ user_id: userId, steps, completed_at: done ? new Date().toISOString() : null, updated_at: new Date().toISOString() });
  window.dispatchEvent(new Event("cv-changed"));
}
