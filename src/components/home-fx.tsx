import { useEffect, useRef, useState } from "react";

const WORDS = ["Planeje.", "Treine.", "Evolua.", "Conquiste."];

export function TypewriterTagline() {
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    const full = WORDS.join(" ");
    let i = 0;
    let t: ReturnType<typeof setTimeout>;
    const step = () => {
      i++;
      setText(full.slice(0, i));
      if (i >= full.length) return setDone(true);
      t = setTimeout(step, full[i - 1] === "." ? 400 : 70);
    };
    t = setTimeout(step, 1200);
    return () => clearTimeout(t);
  }, []);
  const words = text.split(" ");
  return (
    <p aria-label={WORDS.join(" ")} className="mt-6 min-h-[2.5em] font-display text-2xl font-bold uppercase leading-tight tracking-wide sm:text-3xl">
      <span aria-hidden>
        {words.slice(0, 2).join(" ")}
        {words.length > 2 && <br />}
        {words.slice(2).join(" ")}
        <span className={`ml-1 text-primary ${done ? "c01-blink" : ""}`}>|</span>
      </span>
    </p>
  );
}

function useInView<T extends Element>(threshold: number) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setSeen(true); obs.disconnect(); } }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

function Counter({ value, suffix, delay, start }: { value: number; suffix: string; delay: number; start: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf = 0;
    const timer = setTimeout(() => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / 1800);
        setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [start, value, delay]);
  return <span>{n.toLocaleString("pt-BR")}{suffix}</span>;
}

const STATS = [
  { value: 47, suffix: "", label: "Operações disponíveis" },
  { value: 2840, suffix: "", label: "Candidatos ativos" },
  { value: 68, suffix: "%", label: "Taxa de aprovação" },
];

export function StatsCounters() {
  const [ref, seen] = useInView<HTMLElement>(0.3);
  return (
    <section ref={ref} className="border-y border-[rgba(220,38,38,0.15)] bg-[#111111] py-[60px]">
      <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-10 px-5 text-center sm:grid-cols-3 lg:px-10">
        {STATS.map((s, i) => (
          <div key={s.label}>
            <div className="font-mono text-[56px] font-bold leading-none text-[#dc2626]"><Counter value={s.value} suffix={s.suffix} delay={i * 150} start={seen} /></div>
            <div className="mt-3 font-mono text-[11px] uppercase tracking-[3px] text-[#888888]">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function C01Divider({ label }: { label: string }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.15);
  const [scanned, setScanned] = useState(false);
  useEffect(() => { if (seen) { const t = setTimeout(() => setScanned(true), 100); return () => clearTimeout(t); } return undefined; }, [seen]);
  return (
    <div ref={ref} className="mx-auto mb-12 flex max-w-[1500px] items-center gap-4 overflow-hidden px-5 lg:px-10">
      <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[3px] text-[#dc2626]">C01 // {label}</span>
      <div className={`h-px flex-1 origin-left bg-[#dc2626] transition-transform duration-800 ease-[cubic-bezier(0.4,0,0.2,1)] ${scanned ? "scale-x-100" : "scale-x-0"}`} />
    </div>
  );
}
