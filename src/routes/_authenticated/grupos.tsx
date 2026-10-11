import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { DemoTag, MetricStrip, Panel, RankingTable } from "@/components/ops";
import { group, ranking } from "@/lib/demo-data";

export const Route = createFileRoute("/_authenticated/grupos")({ head: () => ({ meta: [{ title: "Grupos — COMANDO 01" }, { name: "description", content: "Acompanhe seu grupo de preparação e o ranking interno." }, { property: "og:title", content: "Grupos — COMANDO 01" }, { property: "og:description", content: "Preparação coletiva com foco individual." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: Page });

function Page() {
  return (
    <AppShell title="Grupos" code="C01 // GRP">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><span className="label-ops">{group.code}</span><h2 className="mt-2 font-display text-5xl font-black uppercase">{group.name}</h2></div><DemoTag /></div>
      <MetricStrip items={[{ label: "Membros", value: String(group.members) }, { label: "Sua posição", value: `#${group.myPosition}` }, { label: "Aproveitamento médio", value: `${group.avgAccuracy}%` }, { label: "Operações concluídas", value: String(group.ops) }]} />
      <Panel code="RANK // INTERNO" title="Ranking interno" className="mt-5"><RankingTable rows={ranking} /></Panel>
    </AppShell>
  );
}
