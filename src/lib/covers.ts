import { supabase } from "@/integrations/supabase/client";

const BUCKET = "covers";
const YEAR = 60 * 60 * 24 * 365;

/** Uploads an image into the covers bucket and returns its storage path. */
export async function uploadCover(folder: string, file: File) {
  if (!file.type.startsWith("image/")) throw new Error("Envie um arquivo de imagem.");
  if (file.size > 5 * 1024 * 1024) throw new Error("A imagem deve ter até 5 MB.");
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${folder}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  return path;
}

const CACHE_KEY = "c01-cover-urls";
function readCache(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) ?? "{}"); } catch { return {}; }
}

/** Resolves storage paths to viewable URLs (bucket is private; reads are allowed by policy).
 * Signed URLs are cached per path so the browser reuses the same image on reload. */
export async function coverUrls(paths: (string | null | undefined)[], bucket = BUCKET) {
  const list = [...new Set(paths.filter((p): p is string => Boolean(p)))];
  if (!list.length) return {} as Record<string, string>;
  const cache = typeof window === "undefined" ? {} : readCache();
  const out: Record<string, string> = {};
  const missing = list.filter((p) => { const hit = cache[`${bucket}/${p}`]; if (hit) out[p] = hit; return !hit; });
  if (missing.length) {
    const { data } = await supabase.storage.from(bucket).createSignedUrls(missing, YEAR);
    (data ?? []).forEach((row) => { if (row.path && row.signedUrl) { out[row.path] = row.signedUrl; cache[`${bucket}/${row.path}`] = row.signedUrl; } });
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch { /* storage full */ }
  }
  return out;
}

/** Only admins may delete plans, and only institutional ones (personal plans belong to their owner). */
export function canAdminDeletePlan(plan: { owner_id: string | null }, isAdmin: boolean) {
  return isAdmin && plan.owner_id === null;
}

/** Plan cover rule: staff edit institutional plans; owners edit their personal plan. */
export function canEditPlanCover(plan: { owner_id: string | null }, userId: string, isStaff: boolean) {
  return plan.owner_id === null ? isStaff : plan.owner_id === userId;
}

/** Plan visibility rule: personal plans only for the owner; institutional for everyone. */
export function canSeePlan(plan: { owner_id: string | null }, userId: string) {
  return plan.owner_id === null || plan.owner_id === userId;
}

export function subjectTone(name: string | null | undefined) {
  const s = name ?? "geral";
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return `var(--subject-${(h % 6) + 1})`;
}
