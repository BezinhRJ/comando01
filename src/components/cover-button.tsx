import { ImagePlus } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { uploadCover } from "@/lib/covers";

/** Overlay button to upload a new card image. Render only for users allowed to edit. */
export function CoverButton({ folder, onUploaded }: { folder: string; onUploaded: (path: string) => Promise<void> | void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); ref.current?.click(); }}
        className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 border border-border bg-background/85 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-foreground backdrop-blur transition-colors hover:border-primary"
        disabled={busy}
      >
        <ImagePlus className="size-3" />{busy ? "Enviando..." : "Trocar imagem"}
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setBusy(true);
          try { const path = await uploadCover(folder, file); await onUploaded(path); toast.success("Imagem atualizada."); }
          catch (err) { toast.error(err instanceof Error ? err.message : "Falha ao enviar imagem."); }
          setBusy(false);
        }}
      />
    </>
  );
}
