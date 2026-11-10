import { useEffect, useState } from "react";
import { Feather } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { quickCapture } from "./data";

export function QuickCapture() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.altKey && e.key.toLowerCase() === "n") { e.preventDefault(); setOpen(true); } };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, []);
  const save = async () => {
    try { await quickCapture(text); setText(""); setOpen(false); toast.success("Captura enviada para ENTRADA"); window.dispatchEvent(new Event("cv-changed")); }
    catch (e) { toast.error((e as Error).message); }
  };
  return (<>
    <button aria-label="Captura rápida (Alt+N)" onClick={() => setOpen(true)} className="fixed bottom-5 right-5 z-40 grid size-11 place-items-center border border-border bg-card text-muted-foreground shadow-lg hover:border-primary hover:text-foreground"><Feather className="size-4" /></button>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent>
      <DialogHeader><span className="label-ops">C01 // CAPTURA RÁPIDA</span><DialogTitle className="font-display text-2xl uppercase">Registro de campo</DialogTitle></DialogHeader>
      <Textarea autoFocus rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="Anote agora, organize depois. Vai para a pasta ENTRADA." onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) void save(); }} />
      <div className="flex justify-end"><Button disabled={!text.trim()} onClick={() => void save()}>Enviar para ENTRADA</Button></div>
    </DialogContent></Dialog>
  </>);
}
