import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Volume2, VolumeX } from "lucide-react";
import { useRef, useState } from "react";
import hero from "@/assets/hero-armory.jpg";
import heroVideo from "@/assets/hero-video.mp4.asset.json";
import heroVideoMobile from "@/assets/hero-video-mobile.mp4.asset.json";
import { DossierCard } from "@/components/ops";
import { C01Divider, StatsCounters, TypewriterTagline } from "@/components/home-fx";
import { PublicHeader } from "@/components/public-header";
import { useSimulationCards } from "@/lib/simulation-cards";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "COMANDO 01 — Preparação para concursos policiais" }, { name: "description", content: "Simulados, cronogramas e inteligência de desempenho para candidatos às principais carreiras policiais." }, { property: "og:title", content: "COMANDO 01 — Preparação tática para carreiras policiais" }, { property: "og:description", content: "Planeje. Treine. Evolua. Conquiste. Simulados, Plano de Missão e Intel em um centro de operações." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Home,
});

const modules = [
  { code: "C01 // OPS", title: "Simulados", copy: "Operações completas no padrão das bancas, com debriefing objetivo.", to: "/simulados" },
  { code: "C01 // MIS", title: "Plano de Missão", copy: "Cronograma em missões diárias, calendário e reforços automáticos.", to: "/plano-de-missao" },
  { code: "C01 // INTEL", title: "Intel", copy: "Aproveitamento por disciplina e pontos críticos identificados.", to: "/intel" },
  { code: "C01 // RANK", title: "Ranking", copy: "Sua posição no quadro geral e dentro do seu grupo.", to: "/ranking" },
] as const;

function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const sims = useSimulationCards();

  // iOS Safari só permite autoplay se o atributo muted existir no HTML;
  // o React aplica muted como propriedade, então forçamos via ref.
  const setVideoRef = (video: HTMLVideoElement | null) => {
    videoRef.current = video;
    if (video) {
      video.muted = true;
      video.play().catch(() => {});
    }
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  return (
    <div className="bg-background text-foreground">
      <PublicHeader transparent />
      <section className="relative flex min-h-[100svh] items-center overflow-hidden">
        <video ref={setVideoRef} poster={hero} autoPlay loop muted playsInline preload="auto" className="absolute inset-0 size-full object-cover object-[70%_center] sm:object-[70%_center] object-[80%_center]">
          <source src={heroVideoMobile.url} type="video/mp4" media="(max-width: 768px)" />
          <source src={heroVideo.url} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-background/40 sm:bg-background/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent sm:via-background/75" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
        <div className="absolute inset-0 tactical-grid opacity-[0.25]" />
        <div className="pointer-events-none absolute right-6 top-24 hidden text-right font-mono text-[10px] leading-5 tracking-widest text-subtle lg:block">22°54'S 43°10'W<br />SETOR 01 · ARMORY<br />SYS ONLINE</div>
        <button type="button" onClick={toggleSound} aria-label={muted ? "Ativar som do vídeo" : "Desativar som do vídeo"} className="absolute bottom-6 right-6 z-10 flex size-10 items-center justify-center border border-foreground/25 bg-background/60 text-foreground backdrop-blur transition-colors hover:border-foreground">
          {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        </button>
        <div className="relative mx-auto w-full max-w-[1500px] px-5 pt-24 pb-16 lg:px-10">
          <div className="max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-700">
            <span className="flex items-center gap-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-muted-foreground"><span className="h-px w-6 sm:w-8 bg-primary" />Preparação para carreiras policiais</span>
            <h1 className="mt-4 sm:mt-6 font-display text-[3.5rem] sm:text-7xl sm:text-8xl lg:text-[10rem] font-black uppercase leading-[0.85]">Comando <span className="text-primary">01</span></h1>
            <TypewriterTagline />
            <p className="mt-4 sm:mt-6 max-w-lg text-sm sm:text-base leading-7 text-muted-foreground">Simulados, cronogramas e inteligência de desempenho para candidatos às principais carreiras policiais.</p>
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row flex-wrap gap-3">
              <Link to="/login" search={{ mode: "signup" }} className="group inline-flex items-center justify-center gap-3 bg-primary px-6 py-4 font-mono text-xs uppercase tracking-[0.18em] text-primary-foreground transition-colors hover:bg-primary/85">Começar agora<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
              <Link to="/simulados" className="inline-flex items-center justify-center border border-foreground/25 px-6 py-4 font-mono text-xs uppercase tracking-[0.18em] transition-colors hover:border-foreground">Conhecer a plataforma</Link>
            </div>
          </div>
        </div>
      </section>

      <StatsCounters />

      <section className="mx-auto max-w-[1500px] py-20">
        <C01Divider label="Módulos" />
        <div className="px-5 lg:px-10">
        <div className="grid border-l border-t border-border grid-cols-2 lg:grid-cols-4">
          {modules.map((m) => (
            <Link key={m.to} to={m.to} className="ops-panel group border-0 border-b border-r p-5 sm:p-8 lg:min-h-72">
              <span className="label-ops">{m.code}</span>
              <h2 className="mt-8 sm:mt-16 font-display text-xl sm:text-3xl font-extrabold uppercase">{m.title}</h2>
              <p className="mt-2 sm:mt-3 text-xs sm:text-sm leading-6 text-muted-foreground">{m.copy}</p>
              <ArrowRight className="mt-5 sm:mt-8 size-4 sm:size-5 text-subtle transition-all group-hover:translate-x-1.5 group-hover:text-primary" />
            </Link>
          ))}
        </div>
        </div>
      </section>

      <section className="border-t border-border bg-secondary py-20 topo">
        <C01Divider label="Operações em destaque" />
        <div className="mx-auto max-w-[1500px] px-5 lg:px-10">
          <div className="flex items-end justify-between gap-6">
            <div><span className="label-ops">Arquivo // Operações</span><h2 className="mt-2 font-display text-3xl sm:text-5xl font-black uppercase">Operações em destaque</h2></div>
            <Link to="/simulados" className="hidden font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-foreground sm:block">Ver todas →</Link>
          </div>
          <div className="mt-8 sm:mt-10 grid gap-4 grid-cols-2 lg:grid-cols-4">{sims.items.slice(0, 4).map((s) => <DossierCard key={s.id} item={s} coverUrl={sims.covers[s.id]} pending={!sims.ready} />)}</div>
          <Link to="/simulados" className="mt-6 flex justify-center font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-foreground sm:hidden">Ver todas →</Link>
        </div>
      </section>

      <footer className="border-t border-border px-5 py-8"><div className="mx-auto flex max-w-[1500px] flex-col gap-3 font-mono text-[10px] uppercase tracking-widest text-subtle sm:flex-row sm:justify-between"><span>COMANDO 01 // Centro de preparação independente</span><span>Sem vínculo com órgãos policiais oficiais</span></div></footer>
    </div>
  );
}
