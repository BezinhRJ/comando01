import { createFileRoute } from "@tanstack/react-router";
import { DemoTag, MedalPatch } from "@/components/ops";
import { PublicHeader } from "@/components/public-header";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { medals as demoMedals } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/conquistas")({ head: () => ({ meta: [{ title: "Honrarias — COMANDO 01" }, { name: "description", content: "Insígnias por disciplina, constância, precisão e resistência na preparação." }, { property: "og:title", content: "Honrarias — COMANDO 01" }, { property: "og:description", content: "Reconhecimento por marcos reais de preparação." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: Page });

function Page() {
  const [medals, setMedals] = useState<{ code: string; name: string; description: string; insignia: string; shape: string; unlocked: boolean }[]>(demoMedals.map((m) => ({ ...m })));
  useEffect(() => { void supabase.from("medals").select("code,name,description,insignia").eq("is_active", true).order("display_order").then(({ data }) => { if (data?.length) setMedals(data.map((m) => { const d = demoMedals.find((x) => x.code === m.code); return { ...m, shape: d?.shape ?? "shield", unlocked: d?.unlocked ?? false }; })); }); }, []);
  const got = medals.filter((m) => m.unlocked).length;
  return (
    <>
      <PublicHeader />
      <main className="mx-auto min-h-screen max-w-[1300px] px-5 pb-20 pt-28 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-8"><div><span className="label-ops">C01 // HON</span><h1 className="mt-2 font-display text-5xl font-black uppercase sm:text-6xl">Honrarias</h1><p className="mt-2 text-sm text-muted-foreground">{got} de {medals.length} insígnias conquistadas. Critérios iniciais, ajustáveis.</p></div><DemoTag /></div>
        <div className="mt-10 grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-4">
          {medals.map((m) => (
            <article key={m.code} className={cn("ops-panel border-0 border-b border-r p-6", !m.unlocked && "opacity-60")}>
              <div className="flex justify-between"><span className="label-ops">{m.code}</span><span className={cn("font-mono text-[10px] uppercase tracking-widest", m.unlocked ? "text-success" : "text-subtle")}>{m.unlocked ? "Conquistada" : "Bloqueada"}</span></div>
              <div className="my-10"><MedalPatch name={m.name} unlocked={m.unlocked} shape={m.shape} insignia={m.insignia} /></div>
              <h2 className="font-display text-2xl font-extrabold uppercase">{m.name}</h2>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">{m.description}</p>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}
