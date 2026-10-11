import logo from "@/assets/logo.png.asset.json";
import { Link } from "@tanstack/react-router";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-3" aria-label="COMANDO 01 — início">
      <img
        src={logo.url}
        alt=""
        width={256}
        height={256}
        className="size-12 shrink-0 object-contain transition-transform duration-300 group-hover:scale-105"
      />
      {!compact && <span className="font-display text-lg font-bold uppercase text-foreground">Comando <b className="text-primary">01</b></span>}
    </Link>
  );
}

export function StatusCode({ children }: { children: string }) {
  return <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">// {children}</span>;
}
