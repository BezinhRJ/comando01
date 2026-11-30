import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, Clock3, LockKeyhole, Plus, Shield, Target, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { NewPlanDialog } from "@/components/mission-plan/plan-dialogs";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getPlans } from "@/lib/mission-plans";
import { CoverButton } from "@/components/cover-button";
import { canEditPlanCover } from "@/lib/covers";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/plano-de-missao/")({
  head: () => ({ meta: [{ title: "Planos de Missão — COMANDO 01" }, { name: "description", content: "Escolha seu plano de estudos compatível com o cargo que você busca." }, { property: "og:title", content: "Planos de Missão — COMANDO 01" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

type PlanView = Awaited<ReturnType<typeof getPlans>>["plans"][number];

// Mapeamento de categorias do banco para os grupos visuais
const CAREER_GROUPS = [
  {
    key: "POLICIAL",
    label: "Carreiras Policiais",
    icon: Shield,
    description: "Delegado, Agente, Oficial, Perito, PRF, PF, PC, PM",
    categories: ["POLICIAL", "POLICIA", "DELEGADO", "AGENTE", "OFICIAL", "PRF", "PF", "PC", "PM", "MAGISTRATURA"],
  },
] as const;

function groupPlans(plans: PlanView[]) {
  const grouped: Record<string, PlanView[]> = { POLICIAL: [] };
  for (const plan of plans) {
    const cat = (plan.category ?? "").toUpperCase();
    const group = CAREER_GROUPS.find((g) => g.categories.some((c) => cat.includes(c)));
    if (group) grouped[group.key]?.push(plan);
    // planos que não batem com nenhum grupo não aparecem na listagem institucional
  }
  return grouped;
}

function Page() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const [plans, setPlans] = useState<PlanView[]>([]);
  const [isStaff, setIsStaff] = useState(false);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const data = await getPlans(user.id);
    setPlans(data.plans);
    setIsStaff(data.isStaff);
    setLoading(false);
  };

  useEffect(() => { void load(); }, [user.id]);

  const institutional = plans.filter((p) => p.owner_id === null);
  const personal = plans.filter((p) => p.owner_id === user.id);
  const active = plans.filter((p) => p.activation?.active);
  const grouped = groupPlans(institutional);

  const toggleGroup = (key: string) => {
    setExpandedGroup((prev) => (prev === key ? null : key));
    setSelectedPlan(null);
  };

  return (
    <AppShell title="Plano de missão" code="CENTRAL // PLANOS">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] text-primary">BIBLIOTECA OPERACIONAL // {String(plans.length).padStart(2, "0")} PLANOS</span>
          <h2 className="mt-2 font-display text-4xl font-bold uppercase sm:text-6xl">Escolha seu<br />plano de estudos.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            Selecione a carreira que você busca e ative o cronograma compatível com o cargo — edital verticalizado em missões diárias, agenda e análise de desempenho.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus />Novo plano pessoal</Button>
      </div>

      {/* Em operação */}
      {active.length > 0 && (
        <section className="mb-8">
          <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-widest text-primary">Em operação</h3>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {active.map((plan) => (
              <ActivePlanCard key={plan.id} plan={plan} userId={user.id} isStaff={isStaff} onChange={load} />
            ))}
          </div>
        </section>
      )}

      {/* Carreiras — seletor */}
      {loading ? (
        <div className="border border-border bg-card p-12 text-center text-muted-foreground">Carregando planos...</div>
      ) : (
        <section className="mb-8">
          <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-widest text-muted-foreground">Planos por carreira</h3>

          <div className="space-y-3">
            {CAREER_GROUPS.map((group) => {
              const groupPlansData = grouped[group.key] ?? [];
              const isOpen = expandedGroup === group.key;
              const Icon = group.icon;

              return (
                <div key={group.key} className="border border-border bg-card overflow-hidden">
                  {/* Career header button */}
                  <button
                    onClick={() => toggleGroup(group.key)}
                    className={cn(
                      "w-full flex items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-accent",
                      isOpen && "bg-accent border-b border-border"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn("grid size-10 place-items-center border border-border", isOpen ? "border-primary text-primary" : "text-muted-foreground")}>
                        <Icon className="size-5" />
                      </div>
                      <div>
                        <div className="font-display text-lg font-bold uppercase">{group.label}</div>
                        <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest">{group.description}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[10px] text-muted-foreground">{groupPlansData.length} plano{groupPlansData.length !== 1 ? "s" : ""}</span>
                      <ChevronDown className={cn("size-4 text-muted-foreground transition-transform duration-200", isOpen && "rotate-180")} />
                    </div>
                  </button>

                  {/* Expanded — concurso buttons */}
                  {isOpen && (
                    <div className="px-5 py-4">
                      {groupPlansData.length === 0 ? (
                        <p className="py-4 text-center font-mono text-[11px] uppercase tracking-widest text-subtle">Em breve — planos sendo preparados</p>
                      ) : (
                        <>
                          <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Selecione o concurso:</p>
                          <div className="flex flex-wrap gap-2">
                            {groupPlansData.map((plan) => (
                              <button
                                key={plan.id}
                                onClick={() => setSelectedPlan((prev) => (prev === plan.id ? null : plan.id))}
                                className={cn(
                                  "border px-4 py-2 font-mono text-[11px] uppercase tracking-widest transition-colors",
                                  selectedPlan === plan.id
                                    ? "border-primary bg-primary/10 text-foreground"
                                    : "border-border text-muted-foreground hover:border-primary/60 hover:text-foreground"
                                )}
                              >
                                {plan.code}
                              </button>
                            ))}
                          </div>

                          {/* Edital verticalizado em cards */}
                          {selectedPlan && groupPlansData.some((p) => p.id === selectedPlan) && (
                            <PlanMissionsPreview
                              plan={groupPlansData.find((p) => p.id === selectedPlan)!}
                              userId={user.id}
                              isStaff={isStaff}
                              onChange={load}
                            />
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Planos pessoais */}
      {personal.length > 0 && (
        <section className="mb-8">
          <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-widest text-muted-foreground">Planos pessoais</h3>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {personal.map((plan) => (
              <ActivePlanCard key={plan.id} plan={plan} userId={user.id} isStaff={isStaff} onChange={load} />
            ))}
          </div>
        </section>
      )}

      {/* Staff */}
      {isStaff && (
        <div className="mt-8 border-l-2 border-primary bg-card p-5">
          <span className="font-mono text-[10px] text-primary">PERMISSÃO // GESTÃO</span>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Sua conta pode criar, publicar, duplicar e acompanhar planos institucionais.</p>
            <Button asChild variant="outline"><Link to="/gestao-planos">Abrir gestão</Link></Button>
          </div>
        </div>
      )}

      <NewPlanDialog open={open} onOpenChange={setOpen} userId={user.id} onCreated={(id) => navigate({ to: "/plano-de-missao/$id", params: { id } })} />
    </AppShell>
  );
}

/** Edital do plano verticalizado em cards de missão */
function PlanMissionsPreview({ plan, userId, isStaff, onChange }: { plan: PlanView; userId: string; isStaff: boolean; onChange: () => void }) {
  const pct = plan.missionCount ? Math.round((plan.completedCount / plan.missionCount) * 100) : 0;

  return (
    <div className="mt-5 animate-in fade-in slide-in-from-top-2 duration-200">
      {/* Plan summary */}
      <div className="mb-4 border border-border bg-background p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="font-mono text-[10px] text-primary">{plan.code} // {plan.category}</span>
            <h4 className="mt-1 font-display text-xl font-bold uppercase">{plan.title}</h4>
            <p className="mt-1 text-sm leading-5 text-muted-foreground">{plan.description}</p>
          </div>
          {plan.access_level === "SPECIAL" && !plan.hasAccess && <LockKeyhole className="size-4 shrink-0 text-warning" />}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
          <span className="border border-border bg-card p-2 font-mono">{plan.missionCount} missões</span>
          <span className="flex items-center gap-2 border border-border bg-card p-2 font-mono">
            <Clock3 className="size-3" />{Math.round(plan.totalMinutes / 60)}h estimadas
          </span>
          <span className="border border-border bg-card p-2 font-mono col-span-2 sm:col-span-1">
            Progresso: <b>{pct}%</b>
          </span>
        </div>

        {pct > 0 && (
          <div className="mt-3">
            <Progress value={pct} />
          </div>
        )}

        <Button asChild className="mt-4 w-full" variant={plan.hasAccess ? "default" : "outline"}>
          <Link to="/plano-de-missao/$id" params={{ id: plan.id }}>
            {plan.hasAccess
              ? plan.activation?.active ? "Continuar operação" : "Ativar plano"
              : "Ver condições de acesso"}
          </Link>
        </Button>
      </div>
    </div>
  );
}

/** Card compacto para planos em operação / pessoais */
function ActivePlanCard({ plan, userId, isStaff, onChange }: { plan: PlanView; userId: string; isStaff: boolean; onChange: () => void }) {
  const pct = plan.missionCount ? Math.round((plan.completedCount / plan.missionCount) * 100) : 0;
  const [removing, setRemoving] = useState(false);

  async function removePlan() {
    if (!confirm(`Remover o plano "${plan.title}"? Seu progresso de estudo será mantido.`)) return;
    setRemoving(true);
    // Desativa a activation — mantém mission_progress intacto
    const { error } = await supabase
      .from("plan_activations")
      .update({ active: false })
      .eq("user_id", userId)
      .eq("plan_id", plan.id);
    setRemoving(false);
    if (error) toast.error(error.message);
    else { toast.success("Plano removido. Seu progresso foi mantido."); onChange(); }
  }

  return (
    <article className="group overflow-hidden border border-border bg-card transition-colors hover:border-primary/60">
      <div className="relative aspect-[16/8] overflow-hidden border-b border-border bg-background">
        {plan.coverUrl
          ? <img src={plan.coverUrl} alt="" loading="lazy" className="size-full object-cover opacity-80 grayscale-[25%]" />
          : <div className="grid size-full place-items-center font-mono text-[10px] uppercase tracking-widest text-subtle">{plan.code}</div>}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
        {canEditPlanCover(plan, userId, isStaff) && (
          <CoverButton folder={`plans/${plan.id}`} onUploaded={async (path) => {
            const { error } = await supabase.from("study_plans").update({ cover_path: path }).eq("id", plan.id);
            if (error) toast.error(error.message); else onChange();
          }} />
        )}
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="font-mono text-[10px] text-primary">{plan.code} // {plan.category}</span>
          {plan.access_level === "SPECIAL" && !plan.hasAccess
            ? <LockKeyhole className="size-4 text-warning" />
            : <Target className="size-4 text-muted-foreground" />}
        </div>
        <h4 className="mt-4 font-display text-2xl font-bold uppercase">{plan.title}</h4>
        <p className="mt-2 min-h-10 text-sm leading-6 text-muted-foreground">{plan.description}</p>
        <div className="mt-5 grid grid-cols-2 gap-2 text-xs">
          <span className="border border-border bg-background p-2">{plan.missionCount} missões</span>
          <span className="flex items-center gap-2 border border-border bg-background p-2"><Clock3 className="size-3" />{Math.round(plan.totalMinutes / 60)}h</span>
        </div>
        <div className="mt-5">
          <div className="mb-2 flex justify-between text-[10px] uppercase text-muted-foreground"><span>Progresso</span><b>{pct}%</b></div>
          <Progress value={pct} />
        </div>
        <Button asChild className="mt-5 w-full" variant={plan.hasAccess ? "default" : "outline"}>
          <Link to="/plano-de-missao/$id" params={{ id: plan.id }}>
            {plan.hasAccess ? plan.activation?.active ? "Continuar operação" : "Abrir plano" : "Ver condições"}
          </Link>
        </Button>
        {/* Remover plano — mantém progresso */}
        <button
          type="button"
          onClick={() => void removePlan()}
          disabled={removing}
          className="mt-3 flex w-full items-center justify-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-zinc-600 transition-colors hover:text-red-400"
        >
          <Trash2 className="size-3" />
          {removing ? "Removendo…" : "Remover plano pessoal"}
        </button>
      </div>
    </article>
  );
}
