import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Brand } from "./brand";
import { Button } from "./ui/button";

const nav = [{ to: "/simulados", label: "Simulados" }, { to: "/ranking", label: "Ranking" }, { to: "/conquistas", label: "Conquistas" }] as const;

export function PublicHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-[1500px] items-center justify-between px-5 lg:px-10">
        <Brand />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Navegação principal">
          {nav.map((item) => <Link key={item.to} to={item.to} className="text-xs font-semibold uppercase text-muted-foreground transition-colors hover:text-foreground">{item.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex"><Button variant="ghost" asChild><Link to="/login">Entrar</Link></Button><Button asChild><Link to="/login" search={{ mode: "signup" }}>Iniciar preparação</Link></Button></div>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Abrir menu" onClick={() => setOpen(!open)}><Menu /></Button>
      </div>
      {open && <div className="border-t border-border bg-background p-5 md:hidden">{nav.map((item) => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="block border-b border-border py-4 text-sm uppercase">{item.label}</Link>)}<Button className="mt-5 w-full" asChild><Link to="/login">Acessar plataforma</Link></Button></div>}
    </header>
  );
}