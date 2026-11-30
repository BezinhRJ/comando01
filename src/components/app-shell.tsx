import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Award, BookOpenCheck, ChevronRight, FileText, LayoutDashboard, LogOut, Menu, Settings, Shield, ShieldCheck, ShoppingBag, Target, Trophy, UserRound, Users, X, Brain, BarChart2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useMyProfile } from "@/lib/my-profile";
import { Brand, StatusCode } from "./brand";
import { PhoneGate } from "./phone-gate";
import { QuickCapture } from "@/features/inteligencia/quick-capture";
import { Button } from "./ui/button";
import { PapiroDrawer } from "./papiro/papiro-drawer";

type NavItem = {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  children?: { to: string; label: string }[];
};

const operations: NavItem[] = [
  {
    to: "/base",
    label: "Base",
    icon: UserRound,
    children: [
      { to: "/perfil", label: "Meu Perfil" },
      { to: "/avatar", label: "Editor de Avatar" },
      { to: "/conquistas", label: "Honrarias" },
      { to: "/base", label: "Dashboard" },
      { to: "/base/questoes", label: "Questões" },
      { to: "/base/disciplinas", label: "Disciplinas" },
    ],
  },
  { to: "/simulados", label: "Simulados", icon: FileText },
  { to: "/plano-de-missao", label: "Plano de missão", icon: Target },
  { to: "/intel", label: "Intel", icon: BookOpenCheck },
  { to: "/base/inteligencia", label: "Central de Inteligência", icon: Brain },
  { to: "/ranking", label: "Ranking", icon: Trophy },
  { to: "/grupos", label: "Grupos", icon: Users },
  { to: "/shop", label: "Shop 01", icon: ShoppingBag },
  { to: "/gestao-planos", label: "Gestão de planos", icon: Settings },
];

function NavLink({ item, onClose }: { item: NavItem; onClose: () => void }) {
  const { location } = useRouterState();
  const pathname = location.pathname;
  const childRoutes = item.children?.map((c) => c.to) ?? [];
  const isActive =
    pathname === item.to ||
    pathname.startsWith(item.to + "/") ||
    childRoutes.some((r) => pathname === r || pathname.startsWith(r + "/"));
  const [expanded, setExpanded] = useState(isActive);

  useEffect(() => {
    if (isActive) setExpanded(true);
  }, [isActive]);

  if (item.children) {
    return (
      <div>
        <button
          onClick={() => setExpanded((v) => !v)}
          className={`flex h-11 w-full items-center gap-3 border-l-2 px-3 text-xs font-semibold uppercase transition-colors hover:bg-accent hover:text-foreground ${isActive ? "border-l-primary bg-accent text-foreground" : "border-transparent text-muted-foreground"}`}
        >
          <item.icon className="size-4 shrink-0" />
          {item.label}
          <ChevronRight
            className={`ml-auto size-3 transition-transform ${expanded ? "rotate-90" : ""}`}
          />
        </button>
        {expanded && (
          <div className="ml-7 mt-0.5 space-y-0.5 border-l border-border pl-3">
            {item.children.map((child) => (
              <Link
                key={child.to}
                to={child.to as "/base"}
                onClick={onClose}
                className={`flex h-9 items-center text-xs font-medium uppercase tracking-wide transition-colors hover:text-foreground ${pathname === child.to ? "text-foreground" : "text-muted-foreground"}`}
              >
                {child.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      to={item.to as "/base"}
      onClick={onClose}
      className={`flex h-11 items-center gap-3 border-l-2 px-3 text-xs font-semibold uppercase transition-colors hover:bg-accent hover:text-foreground ${isActive ? "border-l-primary bg-accent text-foreground" : "border-transparent text-muted-foreground"}`}
    >
      <item.icon className="size-4 shrink-0" />
      {item.label}
      <ChevronRight className="ml-auto size-3" />
    </Link>
  );
}

export function AppShell({
  title,
  code,
  children,
}: {
  title: string;
  code: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [papiroOpen, setPapiroOpen] = useState(false);
  const navigate = useNavigate();
  const profile = useMyProfile();

  const items: NavItem[] = profile?.isAdmin
    ? [...operations, { to: "/admin", label: "Administração", icon: ShieldCheck }]
    : operations;

  const signOut = async () => {
    await supabase.auth.signOut();
    await navigate({ to: "/login", replace: true });
  };

  const closeMenu = () => setOpen(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-sidebar transition-transform duration-300 ease-in-out lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between p-5">
          <Brand />
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={closeMenu}
            aria-label="Fechar menu"
          >
            <X />
          </Button>
        </div>

        <div className="mx-5 border-y border-border py-4">
          <StatusCode>status operacional</StatusCode>
          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="size-2 bg-success" />
            Sistema disponível
          </div>
        </div>

        {/* PAPIRO — Registrador de Estudos */}
        <div className="mx-5 mt-4 mb-2">
          <button
            onClick={() => { setPapiroOpen(true); closeMenu(); }}
            className="group w-full flex items-center gap-3 border border-primary/40 bg-primary/5 px-4 py-3 font-display font-bold uppercase tracking-widest text-primary hover:bg-primary/10 hover:border-primary transition-all"
          >
            <span className="text-base leading-none">💀</span>
            <span className="text-sm">PAPIRO</span>
            <span className="ml-auto font-mono text-[9px] text-primary/60 group-hover:text-primary transition-colors">REGISTRADOR</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto space-y-0.5 px-2" aria-label="Operações">
          {items.map((item) => (
            <NavLink key={item.to} item={item} onClose={closeMenu} />
          ))}
        </nav>

        <div className="p-3 border-t border-border">
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-foreground"
            onClick={signOut}
          >
            <LogOut className="size-4" />
            Encerrar sessão
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-40 flex h-16 items-center border-b border-border bg-background/95 px-5 backdrop-blur-lg lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="mr-3 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Abrir menu"
          >
            <Menu />
          </Button>
          <div>
            <StatusCode>{code}</StatusCode>
            <h1 className="font-display text-xl font-bold uppercase text-foreground">{title}</h1>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-right text-xs text-muted-foreground sm:block">
              Nível operacional
              <br />
              <b className="text-foreground">Em formação</b>
            </span>
            <Link
              to="/perfil"
              aria-label="Perfil"
              className="relative grid size-9 place-items-center overflow-hidden border border-border bg-muted font-mono text-xs hover:border-primary"
            >
              {profile?.avatarUrl ? (
                <img src={profile.avatarUrl} alt="" className="absolute inset-0 size-full object-cover" />
              ) : (
                (profile?.display_name ?? "OP").slice(0, 2).toUpperCase()
              )}
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] p-5 lg:p-8">{children}</main>
      </div>

      <PhoneGate profile={profile} />
      <QuickCapture />
      <PapiroDrawer open={papiroOpen} onClose={() => setPapiroOpen(false)} />

      {/* Mobile overlay */}
      {open && (
        <button
          aria-label="Fechar menu"
          className="fixed inset-0 z-40 bg-overlay lg:hidden"
          onClick={closeMenu}
        />
      )}
    </div>
  );
}

export function DemoFlag() { return <div className="mb-6 flex items-center gap-3 border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-warning"><Shield className="size-4" /><span><b>MODO DEMONSTRATIVO</b> — os indicadores abaixo serão substituídos pelos seus resultados reais.</span></div>; }