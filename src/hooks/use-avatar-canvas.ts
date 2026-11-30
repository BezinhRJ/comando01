/**
 * Hook que renderiza o avatar pixel art numa OffscreenCanvas / Canvas 2D.
 * Composita camadas em ordem, aplicando máscara e pose quando a arma
 * selecionada é "submetralhadora".
 */
import { useEffect, useRef } from "react";
import {
  LAYERS,
  POSE_MASK_URL,
  POSE_SPRITESHEET_URL,
  UNIFORMS,
  avatarUrl,
  type AvatarState,
  type LayerKey,
} from "@/lib/avatar-config";

const CANVAS_W = 96;
const CANVAS_H = 192;

/** Carrega uma imagem (com cache simples por URL). */
const imgCache = new Map<string, HTMLImageElement>();

function loadImage(url: string): Promise<HTMLImageElement> {
  if (imgCache.has(url)) return Promise.resolve(imgCache.get(url)!);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => { imgCache.set(url, img); resolve(img); };
    img.onerror = () => reject(new Error(`Failed to load: ${url}`));
    img.src = url;
  });
}

/** Renderiza o avatar completo num canvas. Retorna URL de dados se quiser exportar. */
export async function renderAvatar(
  canvas: HTMLCanvasElement,
  state: AvatarState,
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.imageSmoothingEnabled = false;

  const usesSubmetralhadora = state.layers["07-armas"] === "submetralhadora";
  const uniformPreset = state.uniformPreset
    ? UNIFORMS.find((u) => u.id === state.uniformPreset)
    : null;

  // Monta lista de URLs a desenhar em ordem
  const drawList: Array<{ url: string; special?: "pose-mask" | "pose-sprite" }> = [];

  for (const layer of LAYERS) {
    const selectedId = state.layers[layer.key];
    if (!selectedId) continue;

    // Se há preset de uniforme, substituir camadas 03-06
    if (uniformPreset && ["03-farda", "04-colete", "05-calcas", "06-botas"].includes(layer.key)) {
      // Pular — serão substituídas pelo preset
      continue;
    }

    const option = layer.options.find((o) => o.id === selectedId);
    if (!option) continue;

    // Camada base ou farda quando tem submetralhadora: aplicar máscara depois
    if (usesSubmetralhadora && (layer.key === "01-base" || layer.key === "03-farda")) {
      drawList.push({ url: option.url, special: "pose-mask" });
    } else {
      drawList.push({ url: option.url });
    }

    // Depois de farda, inserir preset de uniforme (cobre 03-06)
    if (layer.key === "03-farda" && uniformPreset) {
      drawList.push({ url: uniformPreset.url96 });
    }

    // Depois de farda (ou uniforme), desenhar pose da submetralhadora
    if (layer.key === "03-farda" && usesSubmetralhadora) {
      drawList.push({ url: POSE_SPRITESHEET_URL, special: "pose-sprite" });
    }
  }

  // Renderiza cada item da lista
  for (const item of drawList) {
    if (item.special === "pose-mask") {
      // Desenhar a camada com máscara aplicada
      await drawLayerWithMask(ctx, item.url);
    } else if (item.special === "pose-sprite") {
      // Desenhar pose do spritesheet
      await drawPoseSprite(ctx, state.pose);
    } else {
      // Desenhar camada normal
      try {
        const img = await loadImage(item.url);
        ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
      } catch {
        // imagem não encontrada — continua
      }
    }
  }
}

/**
 * Desenha uma camada aplicando a máscara (remove os braços originais
 * para dar espaço à pose da submetralhadora).
 */
async function drawLayerWithMask(
  ctx: CanvasRenderingContext2D,
  layerUrl: string,
): Promise<void> {
  try {
    const [layerImg, maskImg] = await Promise.all([
      loadImage(layerUrl),
      loadImage(POSE_MASK_URL),
    ]);

    // Offscreen para aplicar máscara
    const off = new OffscreenCanvas(CANVAS_W, CANVAS_H);
    const offCtx = off.getContext("2d")!;
    offCtx.imageSmoothingEnabled = false;

    // Desenha camada
    offCtx.drawImage(layerImg, 0, 0, CANVAS_W, CANVAS_H);

    // Aplica máscara (destination-in usa alpha da máscara para cortar)
    offCtx.globalCompositeOperation = "destination-in";
    offCtx.drawImage(maskImg, 0, 0, CANVAS_W, CANVAS_H);
    offCtx.globalCompositeOperation = "source-over";

    ctx.drawImage(off, 0, 0);
  } catch {
    // sem máscara: desenha normalmente
    try {
      const img = await loadImage(layerUrl);
      ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
    } catch {}
  }
}

/** Desenha a célula da pose (A/B/C) a partir do spritesheet. */
async function drawPoseSprite(
  ctx: CanvasRenderingContext2D,
  pose: AvatarState["pose"],
): Promise<void> {
  const colMap = { A: 0, B: 1, C: 2 };
  const col = colMap[pose];
  const sx = col * CANVAS_W; // x na spritesheet
  try {
    const sheet = await loadImage(POSE_SPRITESHEET_URL);
    ctx.drawImage(sheet, sx, 0, CANVAS_W, CANVAS_H, 0, 0, CANVAS_W, CANVAS_H);
  } catch {}
}

// ─── Hook React ───────────────────────────────────────────────────────────────

export function useAvatarCanvas(state: AvatarState, scale = 4) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Escala visual (CSS)
    canvas.style.width  = `${CANVAS_W * scale}px`;
    canvas.style.height = `${CANVAS_H * scale}px`;
    canvas.style.imageRendering = "pixelated";

    renderAvatar(canvas, state).catch(console.error);
  }, [state, scale]);

  return canvasRef;
}
