import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { isValidPhone, maskPhone, phoneDigits } from "@/lib/phone";
import { notifyProfileChanged, type MyProfile } from "@/lib/my-profile";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

/** Blocks new accounts without a phone until they register one. */
export function PhoneGate({ profile }: { profile: MyProfile | null }) {
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  if (!profile || !profile.phone_required || profile.phone) return null;
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPhone(phone)) { toast.error("Informe um celular válido com DDD."); return; }
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ phone: phoneDigits(phone), updated_at: new Date().toISOString() }).eq("id", profile.id);
    setBusy(false);
    if (error) toast.error(error.message); else notifyProfileChanged();
  };
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-background/95 p-5 backdrop-blur">
      <form onSubmit={save} className="w-full max-w-md border border-border bg-card p-8">
        <span className="label-ops">C01 // IDENTIFICAÇÃO</span>
        <h2 className="mt-2 font-display text-3xl font-extrabold uppercase">Cadastre seu celular</h2>
        <p className="mt-2 text-sm text-muted-foreground">Obrigatório para concluir sua identificação no COMANDO 01.</p>
        <Label htmlFor="gate-phone" className="mt-6 block">Celular</Label>
        <Input id="gate-phone" inputMode="tel" required value={phone} onChange={(e) => setPhone(maskPhone(e.target.value))} placeholder="(21) 98765-4321" className="mt-2 h-11" />
        <Button className="mt-5 w-full" disabled={busy}>Salvar e continuar</Button>
      </form>
    </div>
  );
}
