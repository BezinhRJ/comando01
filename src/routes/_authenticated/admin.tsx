import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { CoverButton } from "@/components/cover-button";
import { Insignia, INSIGNIAS } from "@/components/insignia";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { deleteInstitutionalPlan, listUsers, setPlanAccess, setUserRole } from "@/lib/admin.functions";
import { maskPhone } from "@/lib/phone";
import { useMyProfile } from "@/lib/my-profile";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Administração — COMANDO 01" }, { name: "description", content: "Painel administrativo do COMANDO 01." }, { property: "og:title", content: "Administração — COMANDO 01" }, { property: "og:description", content: "Controle total da plataforma." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Falha na operação.");
const cell = "border-b border-border px-3 py-2 align-middle";

function Admin() {
  const me = useMyProfile();
  if (!me) return <AppShell title="Administração" code="C01 // ADM"><p className="label-ops">Verificando credenciais...</p></AppShell>;
  if (!me.isAdmin) return <AppShell title="Administração" code="C01 // ADM"><p className="border border-border bg-card p-8 text-sm text-muted-foreground">Acesso restrito a administradores.</p></AppShell>;
  return (
    <AppShell title="Administração" code="C01 // ADM · CONTROLE TOTAL">
      <Tabs defaultValue="users">
        <TabsList className="mb-5 flex-wrap">{([["users", "Usuários"], ["plans", "Planos"], ["sims", "Simulados"], ["medals", "Medalhas"], ["shop", "Shop 01"]] as const).map(([v, l]) => <TabsTrigger key={v} value={v}>{l}</TabsTrigger>)}</TabsList>
        <TabsContent value="users"><UsersTab myId={me.id} /></TabsContent>
        <TabsContent value="plans"><PlansTab /></TabsContent>
        <TabsContent value="sims"><SimsTab /></TabsContent>
        <TabsContent value="medals"><MedalsTab /></TabsContent>
        <TabsContent value="shop"><ShopTab /></TabsContent>
      </Tabs>
    </AppShell>
  );
}

type U = Awaited<ReturnType<typeof listUsers>>[number];
function UsersTab({ myId }: { myId: string }) {
  const list = useServerFn(listUsers), role = useServerFn(setUserRole), access = useServerFn(setPlanAccess);
  const [users, setUsers] = useState<U[]>([]); const [q, setQ] = useState("");
  const [special, setSpecial] = useState<{ id: string; title: string }[]>([]);
  const load = () => list().then(setUsers).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { void load(); void supabase.from("study_plans").select("id,title").is("owner_id", null).eq("access_level", "SPECIAL").then(({ data }) => setSpecial(data ?? [])); }, []);
  const run = async (p: Promise<unknown>) => { try { await p; await load(); toast.success("Atualizado."); } catch (e) { toast.error(errMsg(e)); } };
  const shown = users.filter((u) => `${u.name} ${u.email} ${u.phone ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <section className="border border-border bg-card p-5">
      <div className="mb-4 flex items-center justify-between gap-4"><span className="label-ops">{users.length} contas</span><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nome, e-mail ou celular" className="max-w-xs" /></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-sm">
        <thead><tr className="label-ops text-left">{["Operador", "E-mail", "Celular", "Cadastro", "Moderador", "Admin", "Acesso especial"].map((h) => <th key={h} className={cell}>{h}</th>)}</tr></thead>
        <tbody>{shown.map((u) => (
          <tr key={u.id}>
            <td className={cell}><b>{u.name}</b></td><td className={cell}>{u.email}</td><td className={`${cell} font-mono`}>{u.phone ? maskPhone(u.phone) : "—"}</td>
            <td className={`${cell} font-mono text-xs`}>{new Date(u.createdAt).toLocaleDateString("pt-BR")}</td>
            {(["moderator", "admin"] as const).map((r) => <td key={r} className={cell}><Switch checked={u.roles.includes(r)} disabled={r === "admin" && u.id === myId} onCheckedChange={(v) => run(role({ data: { userId: u.id, role: r, enabled: v } }))} /></td>)}
            <td className={cell}><div className="flex flex-wrap gap-1">{special.length ? special.map((p) => { const on = u.planIds.includes(p.id); return <button key={p.id} onClick={() => run(access({ data: { userId: u.id, planId: p.id, enabled: !on } }))} className={`border px-2 py-1 font-mono text-[10px] uppercase ${on ? "border-primary bg-primary/15" : "border-border text-muted-foreground"}`}>{p.title}</button>; }) : <span className="text-xs text-subtle">Sem planos especiais</span>}</div></td>
          </tr>))}</tbody>
      </table></div>
    </section>
  );
}

type Plan = { id: string; code: string; title: string; category: string; access_level: string; is_published: boolean };
function PlansTab() {
  const del = useServerFn(deleteInstitutionalPlan);
  const [plans, setPlans] = useState<Plan[]>([]);
  const load = () => supabase.from("study_plans").select("id,code,title,category,access_level,is_published").is("owner_id", null).order("created_at").then(({ data }) => setPlans(data ?? []));
  useEffect(() => { void load(); }, []);
  const toggle = async (p: Plan, v: boolean) => { const { error } = await supabase.from("study_plans").update({ is_published: v }).eq("id", p.id); if (error) toast.error(error.message); else void load(); };
  const remove = async (p: Plan) => { if (!confirm(`Excluir definitivamente "${p.title}" com todas as missões e o progresso dos alunos?`)) return; try { await del({ data: { planId: p.id } }); toast.success("Plano excluído."); void load(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <section className="border border-border bg-card p-5">
      <div className="mb-4 flex items-center justify-between"><span className="label-ops">Planos institucionais</span><Button asChild variant="outline" size="sm"><Link to="/gestao-planos">Criar e editar missões</Link></Button></div>
      <table className="w-full text-sm"><thead><tr className="label-ops text-left">{["Código", "Plano", "Acesso", "Publicado", ""].map((h) => <th key={h} className={cell}>{h}</th>)}</tr></thead>
        <tbody>{plans.map((p) => <tr key={p.id}><td className={`${cell} font-mono text-xs`}>{p.code}</td><td className={cell}><b>{p.title}</b><span className="block text-xs text-muted-foreground">{p.category}</span></td><td className={`${cell} font-mono text-xs`}>{p.access_level}</td><td className={cell}><Switch checked={p.is_published} onCheckedChange={(v) => toggle(p, v)} /></td><td className={`${cell} text-right`}><Button variant="ghost" size="sm" className="text-destructive" onClick={() => remove(p)}><Trash2 />Excluir</Button></td></tr>)}</tbody>
      </table>
      <p className="mt-3 text-xs text-muted-foreground">Planos pessoais não aparecem aqui: cada conta gerencia o seu.</p>
    </section>
  );
}

type Sim = { id: string; code: string; title: string; institution: string; career: string; board: string; phase: string; short: string; image_key: string; question_count: number; duration_minutes: number; is_free: boolean; is_published: boolean; display_order: number };
function SimsTab() {
  const [sims, setSims] = useState<Sim[]>([]);
  const load = () => supabase.from("simulations").select("id,code,title,institution,career,board,phase,short,image_key,question_count,duration_minutes,is_free,is_published,display_order").order("display_order").then(({ data }) => setSims(data ?? []));
  useEffect(() => { void load(); }, []);
  const patch = (id: string, v: Partial<Sim>) => setSims((s) => s.map((x) => (x.id === id ? { ...x, ...v } : x)));
  const save = async (s: Sim) => { const { id, ...rest } = s; const { error } = await supabase.from("simulations").update(rest).eq("id", id); if (error) toast.error(error.message); else toast.success("Simulado salvo."); };
  const add = async () => { const code = `OPS-${String(Date.now()).slice(-4)}`; const { error } = await supabase.from("simulations").insert({ code, title: "Nova operação", institution: "Polícia Federal", career: "Agente", board: "Cebraspe", phase: "PRE_EDITAL", question_count: 120, duration_minutes: 210, is_free: false, is_published: false, short: "PF", display_order: sims.length + 1 }); if (error) toast.error(error.message); else void load(); };
  const remove = async (s: Sim) => { if (!confirm(`Excluir ${s.code}?`)) return; const { error } = await supabase.from("simulations").delete().eq("id", s.id); if (error) toast.error(error.message); else void load(); };
  const cover = async (code: string, path: string) => { const { error } = await supabase.from("simulation_covers").upsert({ simulation_key: code, cover_path: path, updated_at: new Date().toISOString() }); if (error) toast.error(error.message); };
  const txt = (s: Sim, k: keyof Sim, w = "w-32") => <Input value={String(s[k])} onChange={(e) => patch(s.id, { [k]: typeof s[k] === "number" ? Number(e.target.value) || 0 : e.target.value } as Partial<Sim>)} className={`h-8 ${w}`} />;
  return (
    <section className="border border-border bg-card p-5">
      <div className="mb-4 flex items-center justify-between"><span className="label-ops">{sims.length} simulados</span><Button size="sm" onClick={add}><Plus />Novo simulado</Button></div>
      <div className="space-y-3">{sims.map((s) => (
        <div key={s.id} className="flex flex-wrap items-end gap-2 border border-border p-3">
          <div className="relative h-16 w-28 shrink-0 bg-secondary"><CoverButton folder={`simulations/${s.code}`} onUploaded={(p) => cover(s.code, p)} /></div>
          <label className="label-ops">Código{txt(s, "code", "w-24")}</label><label className="label-ops">Título{txt(s, "title", "w-48")}</label><label className="label-ops">Instituição{txt(s, "institution", "w-44")}</label><label className="label-ops">Cargo{txt(s, "career")}</label><label className="label-ops">Banca{txt(s, "board", "w-24")}</label>
          <label className="label-ops">Sigla<select value={s.short} onChange={(e) => patch(s.id, { short: e.target.value })} className="block h-8 border border-input bg-background px-2">{["PF", "PRF", "PC", "PP"].map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="label-ops">Fase<select value={s.phase} onChange={(e) => patch(s.id, { phase: e.target.value })} className="block h-8 border border-input bg-background px-2"><option value="PRE_EDITAL">Pré-edital</option><option value="POS_EDITAL">Pós-edital</option></select></label>
          <label className="label-ops">Imagem padrão<select value={s.image_key} onChange={(e) => patch(s.id, { image_key: e.target.value })} className="block h-8 border border-input bg-background px-2">{["command", "highway", "range", "corridor"].map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="label-ops">Questões{txt(s, "question_count", "w-20")}</label><label className="label-ops">Minutos{txt(s, "duration_minutes", "w-20")}</label><label className="label-ops">Ordem{txt(s, "display_order", "w-16")}</label>
          <label className="label-ops flex flex-col gap-1">Gratuito<Switch checked={s.is_free} onCheckedChange={(v) => patch(s.id, { is_free: v })} /></label>
          <label className="label-ops flex flex-col gap-1">Publicado<Switch checked={s.is_published} onCheckedChange={(v) => patch(s.id, { is_published: v })} /></label>
          <Button size="sm" onClick={() => save(s)}><Save />Salvar</Button><Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(s)}><Trash2 /></Button>
        </div>))}</div>
    </section>
  );
}

type Medal = { id: string; code: string; name: string; description: string; insignia: string; display_order: number; is_active: boolean };
function MedalsTab() {
  const [medals, setMedals] = useState<Medal[]>([]);
  useEffect(() => { void supabase.from("medals").select("id,code,name,description,insignia,display_order,is_active").order("display_order").then(({ data }) => setMedals(data ?? [])); }, []);
  const patch = (id: string, v: Partial<Medal>) => setMedals((s) => s.map((x) => (x.id === id ? { ...x, ...v } : x)));
  const save = async (m: Medal) => { const { id, ...rest } = m; const { error } = await supabase.from("medals").update(rest).eq("id", id); if (error) toast.error(error.message); else toast.success("Medalha salva."); };
  return (
    <section className="grid gap-3 md:grid-cols-2">{medals.map((m) => (
      <div key={m.id} className="flex gap-4 border border-border bg-card p-4">
        <div className="size-16 shrink-0 text-foreground"><Insignia kind={m.insignia} /></div>
        <div className="flex-1 space-y-2">
          <div className="flex gap-2"><Input value={m.name} onChange={(e) => patch(m.id, { name: e.target.value })} className="h-8" /><Input type="number" value={m.display_order} onChange={(e) => patch(m.id, { display_order: Number(e.target.value) })} className="h-8 w-16" /></div>
          <Input value={m.description} onChange={(e) => patch(m.id, { description: e.target.value })} className="h-8" />
          <div className="flex flex-wrap items-center gap-2"><select value={m.insignia} onChange={(e) => patch(m.id, { insignia: e.target.value })} className="h-8 border border-input bg-background px-2 text-sm">{INSIGNIAS.map((i) => <option key={i}>{i}</option>)}</select>
            <span className="label-ops flex items-center gap-2">Ativa<Switch checked={m.is_active} onCheckedChange={(v) => patch(m.id, { is_active: v })} /></span>
            <Button size="sm" className="ml-auto" onClick={() => save(m)}><Save />Salvar</Button></div>
        </div>
      </div>))}</section>
  );
}

type Prod = { id: string; name: string; category: string; description: string; price_cents: number; image_path: string | null; display_order: number; is_active: boolean };
function ShopTab() {
  const [items, setItems] = useState<Prod[]>([]);
  const load = () => supabase.from("shop_products").select("id,name,category,description,price_cents,image_path,display_order,is_active").order("display_order").then(({ data }) => setItems(data ?? []));
  useEffect(() => { void load(); }, []);
  const patch = (id: string, v: Partial<Prod>) => setItems((s) => s.map((x) => (x.id === id ? { ...x, ...v } : x)));
  const save = async (p: Prod) => { const { id, ...rest } = p; const { error } = await supabase.from("shop_products").update(rest).eq("id", id); if (error) toast.error(error.message); else toast.success("Produto salvo."); };
  const add = async () => { const { error } = await supabase.from("shop_products").insert({ name: "Novo produto", display_order: items.length + 1 }); if (error) toast.error(error.message); else void load(); };
  const remove = async (p: Prod) => { if (!confirm(`Excluir ${p.name}?`)) return; await supabase.from("shop_products").delete().eq("id", p.id); void load(); };
  const image = async (p: Prod, path: string) => { const { error } = await supabase.from("shop_products").update({ image_path: path }).eq("id", p.id); if (error) toast.error(error.message); else void load(); };
  return (
    <section className="border border-border bg-card p-5">
      <div className="mb-4 flex items-center justify-between"><span className="label-ops">Produtos de demonstração</span><Button size="sm" onClick={add}><Plus />Novo produto</Button></div>
      <div className="space-y-3">{items.map((p) => (
        <div key={p.id} className="flex flex-wrap items-end gap-2 border border-border p-3">
          <div className="relative h-16 w-28 shrink-0 bg-secondary"><CoverButton folder={`shop/${p.id}`} onUploaded={(path) => image(p, path)} /></div>
          <label className="label-ops">Nome<Input value={p.name} onChange={(e) => patch(p.id, { name: e.target.value })} className="h-8 w-48" /></label>
          <label className="label-ops">Categoria<Input value={p.category} onChange={(e) => patch(p.id, { category: e.target.value })} className="h-8 w-32" /></label>
          <label className="label-ops">Descrição<Input value={p.description} onChange={(e) => patch(p.id, { description: e.target.value })} className="h-8 w-64" /></label>
          <label className="label-ops">Preço (R$)<Input type="number" step="0.01" value={p.price_cents / 100} onChange={(e) => patch(p.id, { price_cents: Math.round(Number(e.target.value) * 100) })} className="h-8 w-24" /></label>
          <label className="label-ops">Ordem<Input type="number" value={p.display_order} onChange={(e) => patch(p.id, { display_order: Number(e.target.value) })} className="h-8 w-16" /></label>
          <label className="label-ops flex flex-col gap-1">Ativo<Switch checked={p.is_active} onCheckedChange={(v) => patch(p.id, { is_active: v })} /></label>
          <Button size="sm" onClick={() => save(p)}><Save />Salvar</Button><Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(p)}><Trash2 /></Button>
        </div>))}</div>
    </section>
  );
}
