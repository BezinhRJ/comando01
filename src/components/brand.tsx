import { Link } from "@tanstack/react-router";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-3" aria-label="COMANDO 01 — início">
      <span className="grid size-9 place-items-center border border-primary font-display text-sm font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">C01</span>
      {!compact && <span className="font-display text-lg font-bold uppercase text-foreground">Comando <b className="text-primary">01</b></span>}
    </Link>
  );
}

export function StatusCode({ children }: { children: string }) {
  return <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">// {children}</span>;
}