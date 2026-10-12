import { createFileRoute } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DemoTag, FadeImg } from "@/components/ops";
import { PublicHeader } from "@/components/public-header";
import { supabase } from "@/integrations/supabase/client";
import { coverUrls } from "@/lib/covers";

export const Route = createFileRoute("/shop")({
  head: () => ({ meta: [{ title: "Shop 01 — COMANDO 01" }, { name: "description", content: "Equipamento, vestuário e materiais de estudo da linha COMANDO 01." }, { property: "og:title", content: "Shop 01 — COMANDO 01" }, { property: "og:description", content: "A linha oficial COMANDO 01: vestuário, equipamento e estudo." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Shop,
});

type Product = { id: string; name: string; category: string; description: string; price_cents: number; image_path: string | null };
export const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function Shop() {
  const [items, setItems] = useState<Product[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [cat, setCat] = useState("Todos");
  useEffect(() => { void supabase.from("shop_products").select("id,name,category,description,price_cents,image_path").eq("is_active", true).order("display_order").then(async ({ data }) => { setItems(data ?? []); setUrls(await coverUrls((data ?? []).map((p) => p.image_path))); }); }, []);
  const cats = ["Todos", ...new Set(items.map((p) => p.category))];
  const list = items.filter((p) => cat === "Todos" || p.category === cat);
  return (
    <>
      <PublicHeader />
      <main className="mx-auto min-h-screen max-w-[1500px] px-5 pb-20 pt-28 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-8">
          <div><span className="label-ops">C01 // SHOP · Arsenal</span><h1 className="mt-2 font-display text-5xl font-black uppercase sm:text-6xl">Shop <span className="text-primary">01</span></h1><p className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Equipe-se para a missão.</p></div>
          <DemoTag />
        </div>
        <div className="mt-6 flex flex-wrap gap-px border border-border bg-border w-fit">
          {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={`px-3 py-2 font-mono text-[10px] uppercase tracking-widest ${cat === c ? "bg-foreground text-background" : "bg-background text-muted-foreground hover:text-foreground"}`}>{c}</button>)}
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((p, i) => (
            <article key={p.id} className="ops-panel group flex flex-col">
              <div className="flex items-center justify-between border-b border-border px-4 py-2.5"><span className="label-ops">C01 // ITM-{String(i + 1).padStart(2, "0")}</span><span className="label-ops">{p.category}</span></div>
              <div className="relative grid aspect-square place-items-center overflow-hidden bg-secondary topo">
                {p.image_path && urls[p.image_path] ? <FadeImg src={urls[p.image_path]!} /> : <ShoppingBag className="size-14 text-subtle" />}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-display text-2xl font-extrabold uppercase leading-none">{p.name}</h3>
                <p className="mt-2 flex-1 text-xs leading-5 text-muted-foreground">{p.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-4"><b className="font-mono text-lg">{brl(p.price_cents)}</b>
                  <button onClick={() => toast("Loja em demonstração — vendas em breve.")} className="border border-primary px-4 py-2 font-mono text-[11px] uppercase tracking-widest transition-colors hover:bg-primary">Adquirir</button></div>
              </div>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}
