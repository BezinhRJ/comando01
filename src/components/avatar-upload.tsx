import { Camera, UserRound } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { uploadAvatar, type MyProfile } from "@/lib/my-profile";
import { cn } from "@/lib/utils";

/** Clickable avatar: shows the photo (or icon) and lets the owner pick a new one. */
export function AvatarUpload({ profile, className }: { profile: MyProfile | null; className?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState<string | null>(null);
  return (
    <button type="button" disabled={!profile || busy} onClick={() => ref.current?.click()} aria-label="Trocar foto de perfil" className={cn("group relative grid place-items-center overflow-hidden border border-primary/50 bg-primary/10", className)}>
      {profile?.avatarUrl ? <img key={profile.avatarUrl} src={profile.avatarUrl} alt="" onLoad={() => setLoaded(profile.avatarUrl)} className={cn("absolute inset-0 size-full object-cover transition-opacity", loaded === profile.avatarUrl ? "opacity-100" : "opacity-0")} /> : <UserRound className="size-1/3 text-primary" />}
      <span className="absolute inset-0 grid place-items-center bg-background/70 opacity-0 transition-opacity group-hover:opacity-100"><span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest"><Camera className="size-3" />{busy ? "Enviando" : "Trocar"}</span></span>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={async (e) => {
        const file = e.target.files?.[0]; e.target.value = "";
        if (!file || !profile) return;
        setBusy(true);
        try { await uploadAvatar(profile.id, file); toast.success("Foto atualizada."); } catch (err) { toast.error(err instanceof Error ? err.message : "Falha ao enviar foto."); }
        setBusy(false);
      }} />
    </button>
  );
}
