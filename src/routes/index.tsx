import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Crosshair, FileText, LockKeyhole, Target } from "lucide-react";
import hero from "@/assets/comando-hero.jpg";
import { PublicHeader } from "@/components/public-header";
import { SectionHeading } from "@/components/section-heading";
import { SimulationCard } from "@/components/simulation-card";
import { Button } from "@/components/ui/button";
import { simulations } from "@/lib/demo-data";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "COMANDO 01 — Preparação para concursos policiais" }, { name: "description", content: "Transforme estudo em operação com simulados, plano de missão e inteligência de desempenho." }, { property: "og:title", content: "COMANDO 01 — Preparação policial orientada por dados" }, { property: "og:description", content: "Simulados, missões e inteligência acadêmica em um centro de operações." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Home,
});

function Home() {
  return <div className="bg-background text-foreground"><PublicHeader />
    <section className="relative flex min-h-[92svh] items-end overflow-hidden pt-18">
      <img src={hero} alt="Estação de preparação tática com equipamentos organizados" width={1920} height={1080} className="absolute inset-0 size-full object-cover object-[66%_center]" />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/10" />
      <div className="absolute inset-0 tactical-grid opacity-[0.05]" />
      <div className="relative mx-auto w-full max-w-[1500px] px-5 pb-16 lg:px-10 lg:pb-24"><div className="max-w-3xl"><span className="font-mono text-xs uppercase tracking-[0.2em] text-primary">// Central de preparação · online</span><h1 className="mt-5 font-display text-6xl font-extrabold uppercase leading-[0.88] sm:text-8xl lg:text-[8rem]">A missão é<br/><span className="text-primary">a aprovação.</span></h1><p className="mt-7 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">Estratégia, execução e análise para quem não trata o concurso policial como tentativa.</p><div className="mt-8 flex flex-wrap gap-3"><Button size="lg" asChild><Link to="/login" search={{ mode: "signup" }}>Assumir o comando <ArrowRight /></Link></Button><Button size="lg" variant="outline" asChild><Link to="/simulados">Explorar simulados</Link></Button></div></div></div>
    </section>
    <section className="border-y border-border bg-card"><div className="mx-auto grid max-w-[1500px] grid-cols-2 lg:grid-cols-4">{[["+120","operações disponíveis"],["24h","acesso à base"],["Dados","decisões objetivas"],["C01","método operacional"]].map(([v,l])=><div key={l} className="border-r border-border p-6 last:border-r-0 lg:p-8"><b className="font-display text-3xl text-foreground">{v}</b><span className="mt-1 block text-[10px] uppercase text-muted-foreground">{l}</span></div>)}</div></section>
    <section className="mx-auto max-w-[1500px] px-5 py-24 lg:px-10"><SectionHeading code="PROTOCOLO CENTRAL" title="Preparação sem ruído" copy="Cada ferramenta existe para responder a uma pergunta: qual é o próximo movimento que mais aproxima você da aprovação?"/><div className="mt-12 grid gap-px bg-border md:grid-cols-3">{([{icon:Target,title:"Plano de missão",copy:"Conteúdo organizado em missões claras, mensuráveis e progressivas."},{icon:FileText,title:"Simulados operacionais",copy:"Provas completas com contexto, tempo e debriefing objetivo."},{icon:BarChart3,title:"Intel acadêmica",copy:"Leitura dos seus resultados reais para localizar riscos e prioridades."}]).map(({icon:Icon,title,copy},i)=><article key={title} className="bg-background p-7"><span className="font-mono text-xs text-primary">0{i+1}</span><Icon className="mt-10 size-7 text-muted-foreground"/><h3 className="mt-5 font-display text-2xl font-bold uppercase">{title}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{copy}</p></article>)}</div></section>
    <section className="border-y border-border bg-card py-24"><div className="mx-auto max-w-[1500px] px-5 lg:px-10"><div className="flex items-end justify-between gap-6"><SectionHeading code="ARQUIVO DE OPERAÇÕES" title="Simulados em destaque"/><Button variant="ghost" className="hidden sm:flex" asChild><Link to="/simulados">Ver arquivo <ArrowRight /></Link></Button></div><div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">{simulations.map((s)=><SimulationCard key={s.id} item={s}/>)}</div></div></section>
    <section className="relative overflow-hidden px-5 py-28 text-center"><div className="absolute inset-0 tactical-grid opacity-[0.08]"/><div className="relative mx-auto max-w-3xl"><Crosshair className="mx-auto size-10 text-primary"/><h2 className="mt-6 font-display text-5xl font-extrabold uppercase sm:text-7xl">Sua preparação precisa de comando.</h2><p className="mx-auto mt-5 max-w-xl text-muted-foreground">Entre na base, receba a missão e transforme desempenho em decisão.</p><Button className="mt-8" size="lg" asChild><Link to="/login" search={{ mode: "signup" }}>Criar identificação <LockKeyhole /></Link></Button></div></section>
    <footer className="border-t border-border px-5 py-8"><div className="mx-auto flex max-w-[1500px] flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between"><span>COMANDO 01 // Centro de preparação independente</span><span>Não possui vínculo com órgãos policiais.</span></div></footer>
  </div>;
}