/**
 * AvatarEditor — Editor de avatar pixel art do COMANDO 01.
 * Canvas compositor + seletores de camada + poses + uniformes + inventário.
 */
import { useState, useCallback } from "react";
import { Download, RefreshCw, Shield, Zap } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  LAYERS,
  POSES,
  UNIFORMS,
  WEAPONS,
  DEFAULT_AVATAR_STATE,
  type AvatarState,
  type LayerKey,
  type PoseId,
} from "@/lib/avatar-config";
import { useAvatarCanvas, renderAvatar } from "@/hooks/use-avatar-canvas";

// Re-export renderAvatar so the route can import from here
export { renderAvatar };

// ─── Sub-componentes ──────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="label-ops mb-2 block text-[10px] tracking-widest text-primary uppercase">
      {children}
    </span>
  );
}

interface LayerOptionBtn {
  id: string;
  label: string;
  url: string;
  selected: boolean;
  onClick: () => void;
}

function LayerOptionBtn({ id, label, url, selected, onClick }: LayerOptionBtn) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={cn(
        "relative flex flex-col items-center gap-1 rounded border p-1 transition-all",
        selected
          ? "border-primary bg-primary/10 shadow-[2px_2px_0_hsl(var(--primary))]"
          : "border-border bg-card hover:border-primary/50 hover:bg-primary/5",
      )}
    >
      {/* Preview tiny da camada */}
      <div className="flex size-10 items-center justify-center overflow-hidden" style={{ imageRendering: "pixelated" }}>
        {url ? (
          <img
            src={url}
            alt={label}
            width={96}
            height={192}
            className="h-full w-auto object-contain"
            style={{ imageRendering: "pixelated" }}
            loading="lazy"
          />
        ) : (
          <span className="font-mono text-xs text-muted-foreground">×</span>
        )}
      </div>
      <span className="max-w-[64px] truncate font-mono text-[9px] text-muted-foreground">
        {label}
      </span>
    </button>
  );
}

// ─── Editor Principal ─────────────────────────────────────────────────────────

export function AvatarEditor() {
  const [state, setState] = useState<AvatarState>(DEFAULT_AVATAR_STATE);
  const [activeLayer, setActiveLayer] = useState<LayerKey>("01-base");
  const [downloading, setDownloading] = useState(false);

  const canvasRef = useAvatarCanvas(state, 4);

  const setLayer = useCallback((key: LayerKey, id: string | null) => {
    setState((prev) => ({
      ...prev,
      uniformPreset: null, // resetar preset ao editar camadas individualmente
      layers: { ...prev.layers, [key]: id },
    }));
  }, []);

  const setUniform = useCallback((id: string | null) => {
    setState((prev) => ({ ...prev, uniformPreset: id }));
  }, []);

  const setPose = useCallback((pose: PoseId) => {
    setState((prev) => ({ ...prev, pose }));
  }, []);

  const reset = () => setState(DEFAULT_AVATAR_STATE);

  const download = async () => {
    setDownloading(true);
    try {
      // Renderizar em canvas temporário 96×192, depois escalar para 384×768
      const srcCanvas = document.createElement("canvas");
      await renderAvatar(srcCanvas, state);

      const exportCanvas = document.createElement("canvas");
      exportCanvas.width  = 96 * 4;
      exportCanvas.height = 192 * 4;
      const ctx = exportCanvas.getContext("2d");
      if (ctx) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(srcCanvas, 0, 0, 96 * 4, 192 * 4);
      }
      const url = exportCanvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = "avatar-c01.png";
      a.click();
      toast.success("Avatar exportado.");
    } catch {
      toast.error("Falha ao exportar.");
    } finally {
      setDownloading(false);
    }
  };

  const currentLayer = LAYERS.find((l) => l.key === activeLayer)!;
  const isSubmachine = state.layers["07-armas"] === "submetralhadora";

  return (
    <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
      {/* ── Painel esquerdo: canvas + ações ── */}
      <aside className="flex flex-col items-center gap-4">
        {/* Canvas do avatar */}
        <div className="border-2 border-primary bg-muted/30 p-2 shadow-[4px_4px_0_hsl(var(--primary))]">
          <canvas
            ref={canvasRef}
            width={96}
            height={192}
            style={{
              width: 96 * 4,
              height: 192 * 4,
              imageRendering: "pixelated",
              display: "block",
            }}
          />
        </div>

        {/* Ações rápidas */}
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={reset}>
            <RefreshCw className="size-3" /> Reset
          </Button>
          <Button size="sm" onClick={download} disabled={downloading}>
            <Download className="size-3" /> PNG
          </Button>
        </div>

        {/* Inventário de armas */}
        <div className="w-full border border-border bg-card p-3">
          <SectionLabel>Inventário // Armas</SectionLabel>
          <div className="grid grid-cols-2 gap-1">
            {WEAPONS.map((w) => (
              <button
                key={w.id}
                title={w.label}
                onClick={() => toast.info(`${w.label} — apenas visual no inventário`)}
                className="flex items-center gap-1.5 rounded border border-border bg-background p-1 hover:border-primary/50 transition-colors"
              >
                <img
                  src={w.url}
                  alt={w.label}
                  style={{ imageRendering: "pixelated", height: 20 }}
                  loading="lazy"
                />
                <span className="font-mono text-[9px] text-muted-foreground truncate">{w.label}</span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* ── Painel direito: seletores ── */}
      <div className="space-y-5">
        {/* Uniformes preset */}
        <section className="border border-border bg-card p-4">
          <SectionLabel>Uniformes preset</SectionLabel>
          <p className="mb-3 font-mono text-[10px] text-muted-foreground">
            Substitui farda + colete + calças + botas de uma vez.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setUniform(null)}
              className={cn(
                "rounded border px-3 py-1 font-mono text-xs uppercase transition-all",
                !state.uniformPreset
                  ? "border-primary bg-primary text-primary-foreground shadow-[2px_2px_0_hsl(var(--primary)/0.4)]"
                  : "border-border bg-card hover:border-primary/50",
              )}
            >
              Personalizado
            </button>
            {UNIFORMS.map((u) => (
              <button
                key={u.id}
                onClick={() => setUniform(u.id)}
                className={cn(
                  "flex items-center gap-2 rounded border px-3 py-1 font-mono text-xs uppercase transition-all",
                  state.uniformPreset === u.id
                    ? "border-primary bg-primary text-primary-foreground shadow-[2px_2px_0_hsl(var(--primary)/0.4)]"
                    : "border-border bg-card hover:border-primary/50",
                )}
              >
                <Shield className="size-3" />
                {u.abbrev}
              </button>
            ))}
          </div>
          {state.uniformPreset && (
            <div className="mt-3 flex flex-wrap gap-2">
              {UNIFORMS.filter((u) => u.id === state.uniformPreset).map((u) => (
                <div key={u.id} className="flex items-center gap-3 rounded border border-border p-2">
                  <img
                    src={u.url96}
                    alt={u.label}
                    style={{ imageRendering: "pixelated", height: 64 }}
                  />
                  <span className="font-mono text-xs text-muted-foreground">{u.label}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Seletor de camada ativa */}
        <section className="border border-border bg-card p-4">
          <SectionLabel>Camadas individuais</SectionLabel>

          {/* Tabs de camada */}
          <div className="mb-4 flex flex-wrap gap-1">
            {LAYERS.map((layer) => (
              <button
                key={layer.key}
                onClick={() => setActiveLayer(layer.key)}
                className={cn(
                  "rounded border px-2 py-0.5 font-mono text-[10px] uppercase transition-all",
                  activeLayer === layer.key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:border-primary/50",
                )}
              >
                {layer.label}
                {layer.optional && <span className="ml-0.5 opacity-50">?</span>}
              </button>
            ))}
          </div>

          {/* Opções da camada ativa */}
          <div className="flex flex-wrap gap-2">
            {currentLayer.optional && (
              <LayerOptionBtn
                id="__none__"
                label="Nenhum"
                url=""
                selected={state.layers[activeLayer] === null}
                onClick={() => setLayer(activeLayer, null)}
              />
            )}
            {currentLayer.options.map((opt) => (
              <LayerOptionBtn
                key={opt.id}
                id={opt.id}
                label={opt.label}
                url={opt.url}
                selected={state.layers[activeLayer] === opt.id}
                onClick={() => setLayer(activeLayer, opt.id)}
              />
            ))}
          </div>
        </section>

        {/* Poses da submetralhadora */}
        {isSubmachine && (
          <section className="border border-primary bg-primary/5 p-4">
            <SectionLabel>
              <Zap className="mr-1 inline size-3" />
              Poses // Submetralhadora
            </SectionLabel>
            <p className="mb-3 font-mono text-[10px] text-muted-foreground">
              Máscara aplicada automaticamente nas camadas base e farda.
            </p>
            <div className="flex gap-3">
              {POSES.map((pose) => (
                <button
                  key={pose.id}
                  onClick={() => setPose(pose.id)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded border px-4 py-2 font-mono text-xs uppercase transition-all",
                    state.pose === pose.id
                      ? "border-primary bg-primary text-primary-foreground shadow-[2px_2px_0_hsl(var(--primary)/0.4)]"
                      : "border-border bg-card hover:border-primary/50",
                  )}
                >
                  <span className="text-lg font-black">{pose.id}</span>
                  <span className="text-[9px]">{pose.label}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
