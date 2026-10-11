import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { PublicHeader } from "@/components/public-header";
import { SectionHeading } from "@/components/section-heading";
import { SimulationCard } from "@/components/simulation-card";
import { Input } from "@/components/ui/input";
import { simulations } from "@/lib/demo-data";
export const Route=createFileRoute("/simulados")({head:()=>({meta:[{title:"Simulados policiais — COMANDO 01"},{name:"description",content:"Arquivo de simulados para carreiras policiais."},{property:"og:title",content:"Simulados policiais — COMANDO 01"},{property:"og:description",content:"Treine com operações completas e debriefing objetivo."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),component:Page});
function Page(){const[q,setQ]=useState("");const items=useMemo(()=>simulations.filter(s=>`${s.title} ${s.institution} ${s.career}`.toLowerCase().includes(q.toLowerCase())),[q]);return <><PublicHeader/><main className="mx-auto min-h-screen max-w-[1500px] px-5 pb-20 pt-32 lg:px-10"><SectionHeading code="ARQUIVO // OPS" title="Simulados operacionais" copy="Selecione o cenário, conheça o protocolo e execute quando estiver pronto."/><div className="relative mt-10 max-w-md"><Search className="absolute left-3 top-3 size-4 text-muted-foreground"/><Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar instituição, carreira ou operação" className="h-10 pl-10"/></div><div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">{items.map(s=><SimulationCard key={s.id} item={s}/>)}</div></main></>}