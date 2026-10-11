import { supabase } from "@/integrations/supabase/client";
import { canSeePlan, coverUrls } from "@/lib/covers";
import type { Json } from "@/integrations/supabase/types";

export type MissionSource = { label: string; description: string; url?: string };
export type Mission = {
  id: string; plan_id: string; subject_id: string | null; code: string; title: string;
  description: string; estimated_minutes: number; position: number; sources: MissionSource[];
  doctrine: string[]; attention: string | null; subject?: { id: string; name: string } | null;
};
export type Plan = {
  id: string; code: string; title: string; description: string; is_published: boolean;
  category: string; access_level: string; owner_id: string | null; source_plan_id: string | null;
  review_threshold: number; missions?: Mission[];
};

export function parseSources(value: Json): MissionSource[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const label = typeof item["label"] === "string" ? item["label"] : "Material";
    const description = typeof item["description"] === "string" ? item["description"] : "";
    const url = typeof item["url"] === "string" ? item["url"] : null;
    return [url ? { label, description, url } : { label, description }];
  });
}

export async function getPlans(userId: string) {
  const [{ data: plans, error }, { data: activations }, { data: progress }, { data: roles }, { data: access }] = await Promise.all([
    supabase.from("study_plans").select("id,code,title,description,is_published,category,access_level,owner_id,source_plan_id,review_threshold,cover_path,missions(id,estimated_minutes)").order("created_at"),
    supabase.from("plan_activations").select("plan_id,active,target_date,daily_hours").eq("user_id", userId),
    supabase.from("mission_progress").select("mission_id,completed").eq("user_id", userId),
    supabase.from("user_roles").select("role").eq("user_id", userId),
    supabase.from("plan_access").select("plan_id,expires_at").eq("user_id", userId),
  ]);
  if (error) throw error;
  const completed = new Set((progress ?? []).filter((row) => row.completed).map((row) => row.mission_id));
  const accessSet = new Set((access ?? []).filter((row) => !row.expires_at || new Date(row.expires_at) > new Date()).map((row) => row.plan_id));
  const visible = (plans ?? []).filter((plan) => canSeePlan(plan, userId));
  const urls = await coverUrls(visible.map((plan) => plan.cover_path));
  return {
    plans: visible.map((plan) => {
      const missions = plan.missions ?? [];
      return { ...plan, missionCount: missions.length, totalMinutes: missions.reduce((sum, m) => sum + m.estimated_minutes, 0), completedCount: missions.filter((m) => completed.has(m.id)).length, coverUrl: plan.cover_path ? urls[plan.cover_path] ?? null : null, activation: (activations ?? []).find((a) => a.plan_id === plan.id) ?? null, hasAccess: plan.access_level !== "SPECIAL" || accessSet.has(plan.id) };
    }),
    isStaff: (roles ?? []).some((row) => row.role === "admin" || row.role === "moderator"),
  };
}

export async function getPlanDetail(planId: string, userId: string) {
  const [{ data: plan, error }, { data: progress }, { data: sourceProgress }, { data: notes }, { data: events }, { data: sessions }, { data: roles }, { data: access }] = await Promise.all([
    supabase.from("study_plans").select("id,code,title,description,is_published,category,access_level,owner_id,source_plan_id,review_threshold,missions(id,plan_id,subject_id,code,title,description,estimated_minutes,position,sources,doctrine,attention,subject:subjects(id,name))").eq("id", planId).maybeSingle(),
    supabase.from("mission_progress").select("mission_id,completed,completed_at,studied_minutes").eq("user_id", userId),
    supabase.from("mission_source_progress").select("mission_id,source_index,completed").eq("user_id", userId),
    supabase.from("mission_notes").select("mission_id,note").eq("user_id", userId),
    supabase.from("mission_calendar_events").select("id,mission_id,subject_id,title,scheduled_date,completed,is_review").eq("user_id", userId).eq("plan_id", planId).order("scheduled_date"),
    supabase.from("study_sessions").select("id,mission_id,studied_seconds,questions,correct_answers,accuracy,studied_on").eq("user_id", userId).eq("plan_id", planId).order("studied_on"),
    supabase.from("user_roles").select("role").eq("user_id", userId),
    supabase.from("plan_access").select("id").eq("user_id", userId).eq("plan_id", planId).maybeSingle(),
  ]);
  if (error) throw error;
  if (!plan) throw new Error("Plano de missão não encontrado.");
  const missions: Mission[] = (plan.missions ?? []).map((mission) => ({ ...mission, sources: parseSources(mission.sources), subject: Array.isArray(mission.subject) ? mission.subject[0] ?? null : mission.subject })).sort((a, b) => a.position - b.position);
  return { plan: { ...plan, missions } as Plan, progress: progress ?? [], sourceProgress: sourceProgress ?? [], notes: notes ?? [], events: events ?? [], sessions: sessions ?? [], isStaff: (roles ?? []).some((r) => r.role === "admin" || r.role === "moderator"), canEdit: plan.owner_id === userId || (plan.owner_id === null && (roles ?? []).some((r) => r.role === "admin" || r.role === "moderator")), hasAccess: plan.owner_id === userId || (roles ?? []).some((r) => r.role === "admin" || r.role === "moderator") || plan.access_level !== "SPECIAL" || Boolean(access) };
}

export function nextStudyDay(date: Date) {
  const next = new Date(date);
  do next.setDate(next.getDate() + 1); while (next.getDay() === 0);
  return next;
}

export function isoDate(date: Date) { return date.toISOString().slice(0, 10); }