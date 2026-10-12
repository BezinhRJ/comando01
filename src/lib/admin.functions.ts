import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function requireAdmin(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Acesso restrito à administração.");
}

export const listUsers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: auth }, { data: profiles }, { data: roles }, { data: access }] = await Promise.all([
      supabaseAdmin.auth.admin.listUsers({ perPage: 1000 }),
      supabaseAdmin.from("profiles").select("id,display_name,phone,created_at"),
      supabaseAdmin.from("user_roles").select("user_id,role"),
      supabaseAdmin.from("plan_access").select("user_id,plan_id"),
    ]);
    return (profiles ?? []).map((p) => ({
      id: p.id,
      name: p.display_name,
      phone: p.phone,
      createdAt: p.created_at,
      email: auth?.users.find((u) => u.id === p.id)?.email ?? "",
      roles: (roles ?? []).filter((r) => r.user_id === p.id).map((r) => r.role as string),
      planIds: (access ?? []).filter((a) => a.user_id === p.id).map((a) => a.plan_id),
    }));
  });

export const setUserRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), role: z.enum(["admin", "moderator"]), enabled: z.boolean() }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    if (!data.enabled && data.role === "admin" && data.userId === context.userId) throw new Error("Você não pode remover seu próprio acesso de admin.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const q = data.enabled
      ? supabaseAdmin.from("user_roles").upsert({ user_id: data.userId, role: data.role }, { onConflict: "user_id,role" })
      : supabaseAdmin.from("user_roles").delete().eq("user_id", data.userId).eq("role", data.role);
    const { error } = await q;
    if (error) throw new Error("Não foi possível alterar o papel.");
    return { ok: true };
  });

export const setPlanAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), planId: z.string().uuid(), enabled: z.boolean() }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = data.enabled
      ? await supabaseAdmin.from("plan_access").insert({ user_id: data.userId, plan_id: data.planId, granted_by: context.userId })
      : await supabaseAdmin.from("plan_access").delete().eq("user_id", data.userId).eq("plan_id", data.planId);
    if (error) throw new Error("Não foi possível alterar o acesso.");
    return { ok: true };
  });

export const deleteInstitutionalPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ planId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: plan } = await supabaseAdmin.from("study_plans").select("owner_id").eq("id", data.planId).maybeSingle();
    if (!plan) throw new Error("Plano não encontrado.");
    if (plan.owner_id !== null) throw new Error("Planos pessoais só podem ser excluídos pelo dono.");
    const { data: ms } = await supabaseAdmin.from("missions").select("id").eq("plan_id", data.planId);
    const ids = (ms ?? []).map((m) => m.id);
    await supabaseAdmin.from("study_sessions").delete().eq("plan_id", data.planId);
    await supabaseAdmin.from("mission_calendar_events").delete().eq("plan_id", data.planId);
    if (ids.length) {
      await supabaseAdmin.from("mission_progress").delete().in("mission_id", ids);
      await supabaseAdmin.from("mission_source_progress").delete().in("mission_id", ids);
      await supabaseAdmin.from("mission_notes").delete().in("mission_id", ids);
    }
    await supabaseAdmin.from("missions").delete().eq("plan_id", data.planId);
    await supabaseAdmin.from("plan_access").delete().eq("plan_id", data.planId);
    await supabaseAdmin.from("plan_activations").delete().eq("plan_id", data.planId);
    await supabaseAdmin.from("study_plans").update({ source_plan_id: null }).eq("source_plan_id", data.planId);
    const { error } = await supabaseAdmin.from("study_plans").delete().eq("id", data.planId);
    if (error) throw new Error("Não foi possível excluir o plano.");
    return { ok: true };
  });
