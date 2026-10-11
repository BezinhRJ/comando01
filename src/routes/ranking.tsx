import { createFileRoute } from "@tanstack/react-router";
import { DemoTag, RankingTable } from "@/components/ops";
import { PublicHeader } from "@/components/public-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { group, ranking } from "@/lib/demo-data";

export const Route = createFileRoute("/ranking")({ head: () => ({ meta: [{ title: "Ranking operacional — COMANDO 01" }, { name: "description", content: "Quadro geral e por grupo de aproveitamento, operações e pontos." }, { property: "og:title", content: "Ranking operacional — COMANDO 01" }, { property: "og:description", content: "Acompanhe sua posição no quadro geral e no seu grupo." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: Page });

function Page() {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto min-h-screen max-w-[1200px] px-5 pb-20 pt-28 lg:px-10">
        <div className="flex items-end justify-between gap-6 border-b border-border pb-8"><div><span className="label-ops">C01 // RANK</span><h1 className="mt-2 font-display text-5xl font-black uppercase sm:text-6xl">Ranking operacional</h1></div><DemoTag /></div>
        <Tabs defaultValue="geral" className="mt-8">
          <TabsList className="rounded-none border border-border bg-secondary p-0"><TabsTrigger value="geral" className="rounded-none px-5 font-mono text-[11px] uppercase tracking-widest">Geral</TabsTrigger><TabsTrigger value="grupo" className="rounded-none px-5 font-mono text-[11px] uppercase tracking-widest">Meu grupo</TabsTrigger></TabsList>
          <TabsContent value="geral" className="mt-6"><RankingTable rows={ranking} /></TabsContent>
          <TabsContent value="grupo" className="mt-6"><p className="mb-4 label-ops">{group.name} · {group.members} operadores</p><RankingTable rows={ranking.slice(2, 8).map((r, i) => ({ ...r, position: i + 1 }))} /></TabsContent>
        </Tabs>
      </main>
    </>
  );
}
