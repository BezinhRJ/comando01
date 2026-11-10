import { Link, useNavigate } from "@tanstack/react-router";
import { Award, BookOpenCheck, ChevronRight, FileText, LayoutDashboard, LogOut, Menu, Settings, Shield, ShieldCheck, ShoppingBag, Target, Trophy, UserRound, Users, X, Brain } from "lucide-react";
import { useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useMyProfile } from "@/lib/my-profile";
import { Brand, StatusCode } from "./brand";
import { PhoneGate } from "./phone-gate";
import { QuickCapture } from "@/features/inteligencia/quick-capture";
import { Button } from "./ui/button";

const operations = [
  { to: "/base", label: "Base", icon: LayoutDashboard },
  { to: "/simulados", label: "Simulados", icon: FileText },
  { to: "/plano-de-missao", label: "Plano de missão", icon: Target },
  { to: "/intel", label: "Intel", icon: BookOpenCheck },
  { to: "/base/inteligencia", label: "Central de Inteligência", icon: Brain },
  { to: "/ranking", label: "Ranking", icon: Trophy },
  { to: "/grupos", label: "Grupos", icon: Users },
  { to: "/conquistas", label: "Honrarias", icon: Award },
  { to: "/perfil", label: "Perfil", icon: UserRound },
  { to: "/shop", label: "Shop 01", icon: ShoppingBag },
  { to: "/gestao-planos", label: "Gestão de planos", icon: Settings },
] as const;

export function AppShell({ title, code, children }: { title: string; code: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const profile = useMyProfile();
  const items = profile?.isAdmin ? [...operations, { to: "/admin", label: "Administração", icon: ShieldCheck } as const] : operations;
  const signOut = async () => { await supabase.auth.signOut(); await navigate({ to: "/login", replace: true }); };
  return (
    <div className="min-h-screen bg-background">
      <aside className={`fixed inset-y-0 left-0 z-50 w-68 border-r border-border bg-sidebar p-5 transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between"><Brand /><Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(false)} aria-label="Fechar menu"><X /></Button></div>
        <div className="mt-10 border-y border-border py-4"><StatusCode>status operacional</StatusCode><div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><span className="size-2 bg-success" />Sistema disponível</div></div>
        <nav className="mt-6 space-y-1" aria-label="Operações">
          {items.map(({ to, label, icon: Icon }) => <Link key={to} to={to} onClick={() => setOpen(false)} activeProps={{ className: "bg-accent text-foreground border-l-primary" }} className="flex h-11 items-center gap-3 border-l-2 border-transparent px-3 text-xs font-semibold uppercase text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"><Icon className="size-4" />{label}<ChevronRight className="ml-auto size-3" /></Link>)}
        </nav>
        <Button variant="ghost" className="absolute bottom-5 left-5 right-5 justify-start text-muted-foreground" onClick={signOut}><LogOut />Encerrar sessão</Button>
      </aside>
      <div className="lg:pl-68">
        <header className="sticky top-0 z-40 flex h-18 items-center border-b border-border bg-background/90 px-5 backdrop-blur-lg lg:px-8"><Button variant="ghost" size="icon" className="mr-3 lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menu"><Menu /></Button><div><StatusCode>{code}</StatusCode><h1 className="font-display text-xl font-bold uppercase text-foreground">{title}</h1></div><div className="ml-auto flex items-center gap-3"><span className="hidden text-right text-xs text-muted-foreground sm:block">Nível operacional<br/><b className="text-foreground">Em formação</b></span><Link to="/perfil" aria-label="Perfil" className="relative grid size-9 place-items-center overflow-hidden border border-border bg-muted font-mono text-xs hover:border-primary">{profile?.avatarUrl ? <img src={profile.avatarUrl} alt="" className="absolute inset-0 size-full object-cover" /> : (profile?.display_name ?? "OP").slice(0, 2).toUpperCase()}</Link></div></header>
        <main className="mx-auto max-w-[1500px] p-5 lg:p-8">{children}</main>
      </div>
      <PhoneGate profile={profile} />
      <QuickCapture />
      {open && <button aria-label="Fechar menu" className="fixed inset-0 z-40 bg-overlay lg:hidden" onClick={() => setOpen(false)} />}
    </div>
  );
}

export function DemoFlag() { return <div className="mb-6 flex items-center gap-3 border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-warning"><Shield className="size-4" /><span><b>MODO DEMONSTRATIVO</b> — os indicadores abaixo serão substituídos pelos seus resultados reais.</span></div>; }