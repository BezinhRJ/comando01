import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function requireStaff(context: { supabase: any; userId: string }) {
  const [{ data: admin }, { data: moderator }] = await Promise.all([
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "moderator" }),
  ]);
  if (!admin && !moderator) throw new Error("Acesso restrito à gestão de planos.");
}

export const duplicatePlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ planId: z.string().uuid(), personal: z.boolean() }))
  .handler(async ({ data, context }) => {
    if (!data.personal) await requireStaff(context);
    const { data: original, error } = await context.supabase.from("study_plans").select("*").eq("id", data.planId).single();
    if (error || !original) throw new Error("Plano de origem não encontrado.");
    if (data.personal && original.access_level === "SPECIAL") {
      const { data: access } = await context.supabase.from("plan_access").select("id").eq("user_id", context.userId).eq("plan_id", data.planId).maybeSingle();
      if (!access) throw new Error("Este plano exige acesso especial.");
    }
    const code = `${data.personal ? "PES" : "CPY"}-${Date.now().toString(36).toUpperCase()}`;
    const { data: created, error: createError } = await context.supabase.from("study_plans").insert({ code, title: `${original.title} — cópia`, description: original.description, category: data.personal ? "Plano pessoal" : original.category, access_level: data.personal ? "PRIVATE" : original.access_level, owner_id: data.personal ? context.userId : null, source_plan_id: original.id, review_threshold: original.review_threshold, is_published: false }).select("id").single();
    if (createError || !created) throw new Error("Não foi possível duplicar o plano.");
    const { data: missions } = await context.supabase.from("missions").select("subject_id,code,title,description,estimated_minutes,position,sources,doctrine,attention").eq("plan_id", original.id).order("position");
    if (missions?.length) {
      const { error: missionError } = await context.supabase.from("missions").insert(missions.map((mission: any) => ({ ...mission, plan_id: created.id })));
      if (missionError) throw new Error("O plano foi criado, mas as missões não puderam ser copiadas.");
    }
    return { id: created.id };
  });