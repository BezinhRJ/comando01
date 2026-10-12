import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { coverUrls } from "@/lib/covers";

export type MyProfile = { id: string; display_name: string; bio: string; avatar_path: string | null; phone: string | null; phone_required: boolean; avatarUrl: string | null; isAdmin: boolean };
const EVT = "c01-profile-changed";
export const notifyProfileChanged = () => window.dispatchEvent(new Event(EVT));

export function useMyProfile() {
  const [profile, setProfile] = useState<MyProfile | null>(null);
  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const [{ data }, { data: admin }] = await Promise.all([
        supabase.from("profiles").select("id,display_name,bio,avatar_path,phone,phone_required").eq("id", user.id).maybeSingle(),
        supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }),
      ]);
      if (!data) return;
      const urls = data.avatar_path ? await coverUrls([data.avatar_path], "avatars") : {};
      setProfile({ ...data, avatarUrl: data.avatar_path ? urls[data.avatar_path] ?? null : null, isAdmin: Boolean(admin) });
    };
    void load();
    window.addEventListener(EVT, load);
    return () => window.removeEventListener(EVT, load);
  }, []);
  return profile;
}

export async function uploadAvatar(userId: string, file: File) {
  if (!file.type.startsWith("image/")) throw new Error("Envie um arquivo de imagem.");
  if (file.size > 5 * 1024 * 1024) throw new Error("A imagem deve ter até 5 MB.");
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${userId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("avatars").upload(path, file, { contentType: file.type });
  if (error) throw error;
  const { error: e2 } = await supabase.from("profiles").update({ avatar_path: path, updated_at: new Date().toISOString() }).eq("id", userId);
  if (e2) throw e2;
  notifyProfileChanged();
}
