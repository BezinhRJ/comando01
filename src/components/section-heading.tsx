import { StatusCode } from "./brand";

export function SectionHeading({ code, title, copy }: { code: string; title: string; copy?: string }) {
  return <div className="max-w-2xl"><StatusCode>{code}</StatusCode><h2 className="mt-3 font-display text-3xl font-bold uppercase leading-none text-foreground sm:text-5xl">{title}</h2>{copy && <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">{copy}</p>}</div>;
}