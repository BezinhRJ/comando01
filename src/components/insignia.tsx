import { cn } from "@/lib/utils";

export const INSIGNIAS = ["shield", "chevrons", "crosshair", "laurel", "star", "eagle", "crown"] as const;
export type InsigniaKind = (typeof INSIGNIAS)[number];

/** Drawn emblem for each medal; stroke uses currentColor, accents use the brand red. */
export function Insignia({ kind, className }: { kind: string; className?: string }) {
  const accent = "var(--primary)";
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <svg viewBox="0 0 48 48" className={cn("size-full", className)} aria-hidden>
      {kind === "shield" && <>
        <path {...common} d="M24 5 39 10v12c0 10-6.5 17-15 21C15.5 39 9 32 9 22V10Z" />
        <path {...common} d="M24 11v26M15 20h18" />
        <path fill={accent} d="M24 11 33 14v6h-9Z" opacity=".9" />
      </>}
      {kind === "chevrons" && <>
        <path {...common} d="M10 14 24 22 38 14" />
        <path {...common} d="M10 22 24 30 38 22" />
        <path stroke={accent} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" d="M10 30 24 38 38 30" />
        <circle cx="24" cy="8" r="2.4" fill="currentColor" />
      </>}
      {kind === "crosshair" && <>
        <circle {...common} cx="24" cy="24" r="14" />
        <circle {...common} cx="24" cy="24" r="7" />
        <path {...common} d="M24 4v9M24 35v9M4 24h9M35 24h9" />
        <circle cx="24" cy="24" r="2.6" fill={accent} />
      </>}
      {kind === "laurel" && <>
        <path {...common} d="M17 40C9 33 8 21 13 10M31 40c8-7 9-19 4-30" />
        {[14, 20, 26, 32].map((y, i) => <g key={y}><path {...common} d={`M${13 + i * 0.6} ${y}c-4-1-6-4-6-6 3 0 6 2 6 6Z`} /><path {...common} d={`M${35 - i * 0.6} ${y}c4-1 6-4 6-6-3 0-6 2-6 6Z`} /></g>)}
        <path fill={accent} d="M24 16 26.4 21.6 32 22 27.6 25.6 29 31 24 28 19 31 20.4 25.6 16 22 21.6 21.6Z" />
      </>}
      {kind === "star" && <>
        <path {...common} d="M24 5 29.3 17.2 42 18.4 32.4 27 35.3 40 24 33.3 12.7 40 15.6 27 6 18.4 18.7 17.2Z" />
        <path fill={accent} d="M24 14 26.8 20.6 34 21.2 28.6 25.8 30.2 32.6 24 29 17.8 32.6 19.4 25.8 14 21.2 21.2 20.6Z" />
      </>}
      {kind === "eagle" && <>
        <path {...common} d="M24 14c-3-6-10-8-19-6 3 4 6 5 9 5-3 1-5 3-6 6 4 0 7-1 9-3-1 3-1 6 1 9" />
        <path {...common} d="M24 14c3-6 10-8 19-6-3 4-6 5-9 5 3 1 5 3 6 6-4 0-7-1-9-3 1 3 1 6-1 9" />
        <path {...common} d="M24 12v22M19 38l5-4 5 4" />
        <path fill={accent} d="M21 12a3 3 0 1 1 6 0l-3 3Z" />
      </>}
      {kind === "crown" && <>
        <path {...common} d="M8 34 6 14l10 9 8-13 8 13 10-9-2 20Z" />
        <path {...common} d="M8 40h32" />
        <circle cx="24" cy="26" r="3" fill={accent} />
        <circle cx="15" cy="29" r="1.6" fill="currentColor" /><circle cx="33" cy="29" r="1.6" fill="currentColor" />
      </>}
    </svg>
  );
}
