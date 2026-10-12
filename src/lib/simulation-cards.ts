import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { coverUrls } from "@/lib/covers";
import { simulations as demo, type Simulation } from "@/lib/demo-data";

export const phaseLabel = (p: string) => (p === "PRE_EDITAL" ? "Pré-edital" : "Pós-edital");

/** Single source for simulation cards across the site: database rows + covers, merged with demo results. */
export function useSimulationCards() {
  const [items, setItems] = useState<Simulation[]>([]);
  const [covers, setCovers] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const [isStaff, setIsStaff] = useState(false);

  const load = async () => {
    const [{ data: sims }, { data: rows }] = await Promise.all([
      supabase.from("simulations").select("*").eq("is_published", true).order("display_order"),
      supabase.from("simulation_covers").select("simulation_key,cover_path"),
    ]);
    const urls = await coverUrls((rows ?? []).map((r) => r.cover_path));
    setCovers(Object.fromEntries((rows ?? []).map((r) => [r.simulation_key, urls[r.cover_path] ?? ""])));
    setItems((sims ?? []).map((s) => {
      const d = demo.find((x) => x.code === s.code);
      return { id: s.code, code: s.code, title: s.title, institution: s.institution, short: s.short as Simulation["short"], career: s.career, board: s.board, questions: s.question_count, minutes: s.duration_minutes, phase: phaseLabel(s.phase), free: s.is_free, accuracy: d?.accuracy ?? 0, status: d?.status ?? "available", ...(d?.position ? { position: d.position } : {}), image: s.image_key as Simulation["image"] };
    }));
    setReady(true);
  };

  useEffect(() => {
    void load();
    void supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", data.user.id);
      setIsStaff((roles ?? []).some((r) => r.role === "admin" || r.role === "moderator"));
    });
  }, []);

  return { items, covers, ready, isStaff, reload: load };
}
