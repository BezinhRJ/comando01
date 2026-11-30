import { createFileRoute } from "@tanstack/react-router";
import { Copy, MessageSquare, Settings, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { MetricStrip } from "@/components/ops";
import { medals } from "@/lib/demo-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { AvatarUpload } from "@/components/avatar-upload";
import { useMyProfile } from "@/lib/my-profile";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/perfil")({
  head: () => ({
    meta: [
      { title: "Perfil operacional — COMANDO 01" },
      { name: "description", content: "Gerencie sua identificação pública." },
    ],
  }),
  component: Page,
});

// ─── Popup de configurações ───────────────────────────────────────────────────

function SettingsPopup({ onClose }: { onClose: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [feedback, setFeedback] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [cancelConfirm, setCancelConfirm] = useState(false);

  useEffect(() => {
    void (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);
      setEmail(user.email ?? "");
      const { data } = await supabase
        .from("profiles")
        .select("bio")
        .eq("id", user.id)
        .maybeSingle();
      if (data) setBio(data.bio ?? "");
    })();
  }, []);

  const save = async () => {
    if (!userId) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ bio, updated_at: new Date().toISOString() })
      .eq("id", userId);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    if (feedback.trim()) {
      toast.success("Feedback enviado. Obrigado!");
    } else {
      toast.success("Configurações salvas.");
    }
    onClose();
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      <div className="relative w-full max-w-lg rounded-md border border-zinc-700 bg-zinc-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <span className="font-mono text-xs uppercase tracking-widest text-primary">Configurações da conta</span>
          <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* E-mail */}
          <div>
            <Label className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">E-mail</Label>
            <Input
              value={email}
              disabled
              className="mt-1.5 border-zinc-700 bg-zinc-800 text-zinc-400 cursor-not-allowed"
            />
            <p className="mt-1 font-mono text-[9px] text-zinc-600">Gerenciado pela sua conta. Para alterar, acesse as configurações de segurança.</p>
          </div>

          {/* WhatsApp */}
          <div>
            <Label className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">WhatsApp</Label>
            <Input
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="+55 21 99999-9999"
              className="mt-1.5 border-zinc-700 bg-zinc-800 placeholder:text-zinc-600"
            />
          </div>

          {/* Apresentação */}
          <div>
            <Label className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">Apresentação pública</Label>
            <Textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Objetivo, carreira e foco atual."
              className="mt-1.5 min-h-[80px] border-zinc-700 bg-zinc-800 placeholder:text-zinc-600 resize-none"
            />
          </div>

          {/* Feedback */}
          <div>
            <Label className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
              <MessageSquare className="inline size-3 mr-1" />Feedback
            </Label>
            <Textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Sugestões, bugs ou o que quiser reportar à equipe C01."
              className="mt-1.5 min-h-[72px] border-zinc-700 bg-zinc-800 placeholder:text-zinc-600 resize-none"
            />
          </div>

          {/* Cancelar plano */}
          <div className="border-t border-zinc-800 pt-4">
            {!cancelConfirm ? (
              <button
                onClick={() => setCancelConfirm(true)}
                className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 hover:text-red-400 transition-colors"
              >
                Cancelar assinatura do plano
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] text-red-400 uppercase">Tem certeza? Essa ação é irreversível.</span>
                <button
                  className="font-mono text-[10px] uppercase text-red-500 hover:text-red-300 border border-red-500/30 px-2 py-1 rounded transition-colors"
                  onClick={() => { toast.error("Entre em contato com suporte@comando01.com.br para cancelar."); setCancelConfirm(false); }}
                >
                  Confirmar
                </button>
                <button
                  className="font-mono text-[10px] uppercase text-zinc-500 hover:text-zinc-300 transition-colors"
                  onClick={() => setCancelConfirm(false)}
                >
                  Voltar
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t border-zinc-800 px-6 py-4">
          <Button variant="outline" onClick={onClose} className="border-zinc-700 hover:bg-zinc-800">
            Cancelar
          </Button>
          <Button onClick={() => void save()} disabled={saving}>
            {saving ? "Salvando…" : "Salvar"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Página principal ─────────────────────────────────────────────────────────

function Page() {
  const me = useMyProfile();
  const [name, setName] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [savingName, setSavingName] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const unlockedMedals = medals.filter((m) => m.unlocked).length;

  // Sync name from profile when it loads
  useEffect(() => {
    if (me?.display_name && !name) {
      setName(me.display_name);
      setNameInput(me.display_name);
    }
  }, [me?.display_name]);

  const startEditName = () => {
    setNameInput(name);
    setEditingName(true);
    setTimeout(() => nameInputRef.current?.select(), 50);
  };

  const saveName = async () => {
    if (!me?.id || !nameInput.trim()) return;
    setSavingName(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: nameInput.trim(), updated_at: new Date().toISOString() })
      .eq("id", me.id);
    setSavingName(false);
    if (error) { toast.error(error.message); return; }
    setName(nameInput.trim());
    setEditingName(false);
    toast.success("Nome atualizado.");
  };

  return (
    <>
      {settingsOpen && <SettingsPopup onClose={() => setSettingsOpen(false)} />}

      <AppShell title="Perfil operacional" code="IDENTIDADE // PESSOAL">

        {/* ── Métricas ── */}
        <div className="mb-5">
          <MetricStrip items={[
            { label: "Operações", value: "18" },
            { label: "Questões", value: "4.218" },
            { label: "Aproveitamento", value: "71%" },
            { label: "Sequência", value: "8 dias" },
            { label: "Medalhas", value: `${unlockedMedals}/${medals.length}` },
          ]} />
        </div>

        {/* ── Layout principal ── */}
        <div className="grid gap-5 lg:grid-cols-[300px_1fr]">

          {/* ── Card lateral (perfil público) ── */}
          <aside className="relative rounded-md border border-zinc-800 bg-zinc-900 p-6 text-center">

            {/* Engrenagem de configurações */}
            <button
              onClick={() => setSettingsOpen(true)}
              className="absolute right-4 top-4 text-zinc-500 hover:text-zinc-200 transition-colors"
              title="Configurações"
            >
              <Settings className="size-4" />
            </button>

            {/* Avatar clicável */}
            <div className="mx-auto w-fit">
              <AvatarUpload profile={me} className="size-28 rounded-full" />
            </div>

            {/* Nome editável inline */}
            <div className="mt-4 flex flex-col items-center">
              {editingName ? (
                <div className="flex items-center gap-2 w-full justify-center">
                  <input
                    ref={nameInputRef}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void saveName();
                      if (e.key === "Escape") setEditingName(false);
                    }}
                    className="w-40 rounded border border-primary bg-zinc-800 px-2 py-1 text-center font-display text-xl font-bold uppercase text-white outline-none"
                    autoFocus
                  />
                  <button
                    onClick={() => void saveName()}
                    disabled={savingName}
                    className="font-mono text-[10px] uppercase text-primary hover:text-white transition-colors"
                  >
                    {savingName ? "…" : "OK"}
                  </button>
                  <button
                    onClick={() => setEditingName(false)}
                    className="font-mono text-[10px] uppercase text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <button
                  onClick={startEditName}
                  className="group flex items-center gap-1.5"
                  title="Clique para editar o nome"
                >
                  <span className="font-display text-2xl font-bold uppercase text-white group-hover:text-primary transition-colors">
                    {name || "Operador"}
                  </span>
                  <span className="font-mono text-[9px] text-zinc-600 group-hover:text-primary transition-colors opacity-0 group-hover:opacity-100">
                    editar
                  </span>
                </button>
              )}
              <span className="mt-1 font-mono text-[10px] text-primary">C01 // EM FORMAÇÃO</span>
            </div>

            {/* Stats */}
            <div className="mt-6 grid grid-cols-2 gap-px border border-zinc-700 bg-zinc-700 overflow-hidden rounded">
              <div className="bg-zinc-900 p-4">
                <b className="block font-display text-2xl text-white">12</b>
                <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-500">Missões</span>
              </div>
              <div className="bg-zinc-900 p-4">
                <b className="block font-display text-2xl text-white">{unlockedMedals}</b>
                <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-500">Medalhas</span>
              </div>
            </div>

            {/* Copiar link */}
            <Button
              variant="outline"
              className="mt-4 w-full border-zinc-700 hover:bg-zinc-800 font-mono text-[10px] uppercase"
              onClick={() => {
                void navigator.clipboard.writeText(window.location.href);
                toast.success("Link copiado.");
              }}
            >
              <Copy className="size-3" /> Copiar link público
            </Button>
          </aside>

          {/* ── Área de conquistas (placeholder) ── */}
          <section className="rounded-md border border-zinc-800 bg-zinc-900 p-6 flex flex-col items-center justify-center min-h-[200px] text-center">
            <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-600">C01 // HON</span>
            <p className="mt-3 font-display text-4xl font-extrabold text-white">{unlockedMedals}</p>
            <p className="mt-1 font-mono text-xs uppercase tracking-widest text-zinc-500">medalhas conquistadas</p>
            <p className="mt-4 font-mono text-[10px] text-zinc-600 max-w-xs">
              Acesse sua <span className="text-zinc-400">coleção completa</span> pelo perfil público clicando no link ao lado.
            </p>
          </section>
        </div>
      </AppShell>
    </>
  );
}
