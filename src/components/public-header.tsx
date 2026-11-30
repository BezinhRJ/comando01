import { Link } from "@tanstack/react-router";
import { Menu, Search, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Brand } from "./brand";
import { supabase } from "@/integrations/supabase/client";

const baseNav = [
  { to: "/simulados", label: "Simulados" },
  { to: "/plano-de-missao", label: "Plano de Missão" },
  { to: "/intel", label: "Intel" },
  { to: "/ranking", label: "Ranking" },
  { to: "/shop", label: "Shop 01" },
] as const;

export function PublicHeader({ transparent = false }: { transparent?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => setLoggedIn(!!data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setLoggedIn(!!session));
    return () => listener.subscription.unsubscribe();
  }, []);

  const homeItem = loggedIn
    ? { to: "/base" as const, label: "Início" }
    : { to: "/" as const, label: "Início" };

  const nav = [homeItem, ...baseNav];
  const solid = !transparent || scrolled || open;

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300", solid ? "border-border bg-background/80 backdrop-blur-xl" : "border-transparent bg-transparent")}>
      <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-6 px-5 lg:px-10">
        <Brand />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegação principal">
          {nav.map((item) => (
            <Link key={item.to} to={item.to} activeOptions={{ exact: item.to === "/" }} activeProps={{ className: "text-foreground after:w-full" }} className="relative py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-primary after:transition-all hover:text-foreground hover:after:w-full">{item.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-1 lg:flex">
          <Link to="/simulados" aria-label="Pesquisar" className="grid size-9 place-items-center text-muted-foreground hover:text-foreground"><Search className="size-4" /></Link>
          <Link to="/perfil" aria-label="Perfil" className="grid size-9 place-items-center text-muted-foreground hover:text-foreground"><UserRound className="size-4" /></Link>
          <Link to="/base" className="ml-3 border border-primary px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-primary">Área do operador</Link>
        </div>
        <button className="grid size-9 place-items-center lg:hidden" aria-label={open ? "Fechar menu" : "Abrir menu"} onClick={() => setOpen(!open)}>{open ? <X className="size-5" /> : <Menu className="size-5" />}</button>
      </div>
      {open && (
        <div className="border-t border-border bg-background px-5 pb-6 lg:hidden">
          {nav.map((item) => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="block border-b border-border py-4 font-mono text-xs uppercase tracking-widest">{item.label}</Link>)}
          {!loggedIn && <Link to="/perfil" onClick={() => setOpen(false)} className="block border-b border-border py-4 font-mono text-xs uppercase tracking-widest">Perfil</Link>}
          {!loggedIn && <Link to="/base" onClick={() => setOpen(false)} className="mt-5 block border border-primary py-3 text-center font-mono text-xs uppercase tracking-widest">Entrar / Área do operador</Link>}
        </div>
      )}
    </header>
  );
}
