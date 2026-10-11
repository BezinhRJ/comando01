# Visual redesign of COMANDO 01, following the new visual brief

## Goal
Apply the visual direction from the new brief to every main screen so you can browse the site and judge identity, hierarchy, proportions and responsiveness. Everything that already works stays as it is: sign-in, the real Mission Plan (matrix, calendar, timer, sessions, performance), plan management and your admin access. Only the look and the arrangement change.

## Visual identity
- Exact palette from the brief: very dark backgrounds (#050606 / #080A09 / panels #0B0D0C), 8% white lines, three levels of text, dark red #B31319 as the brand color. Faint green #55D986 used only for positive statuses, metrics and Intel.
- Type: Barlow Condensed (heavy, uppercase) for headings, Inter for body text, IBM Plex Mono for codes and labels.
- Square blocks (0–4px corners), 1px borders, no SaaS shadows, no colorful gradients, no neon.
- Very faint texture across the site: film grain, a technical grid, a topographic map and small coordinates.
- Hover: a thin red line appears, the background lightens slightly, the arrow shifts a few pixels.

## Screens
1. **Header**: C01 + COMANDO 01 on the left. Links in the center: Início, Simulados, Plano de Missão, Intel, Ranking. Search, profile and ENTRAR / ÁREA DO OPERADOR on the right. Transparent over the Home page; once you scroll it turns translucent black with a blur and a thin bottom line. On mobile it becomes a menu.
2. **Home**: full-screen hero with a new very dark armory-room photo (generated image), a dark overlay and a stronger fade on the left. Eyebrow, the giant COMANDO 01 title, PLANEJE. TREINE. EVOLUA. CONQUISTE., description and both buttons. Below it, four technical modules: OPS, MIS, INTEL and RANK.
3. **Base (dashboard)**: "BOM DIA, [NOME] — OPERAÇÃO EM ANDAMENTO" plus a horizontal bar with 6 metrics. Asymmetric 12-column grid: Intel Acadêmica 8 / Medalha 4, Missão atual 7 / Ranking do grupo 5, Últimas operações 12, Próximas missões 8 / Conquistas 4. Intel shows a monochrome bar per subject, a critical-point callout and a small evolution chart.
4. **Simulados**: "OPERAÇÕES SIMULADAS", filters (Todos, PF, PRF, Polícia Civil, Polícia Penal, Pré/Pós-edital, Concluídos, Favoritos) and a search field. Dossier-style cards with a photo (new generated images), a technical sheet, a status and an available or completed state (score, position, VER DEBRIEFING).
5. **Plano de Missão**: same features as today, with a new operational-planning look: overall progress, current mission (operation sheet), upcoming and completed missions, subjects, days studied and estimated time.
6. **Ranking**: "RANKING OPERACIONAL", tabs Geral / Meu grupo, an elegant table with a subtle highlight for the top 3.
7. **Grupos**: a Grupo Alfa RJ module with members, your position, the average score, completed operations and an internal ranking.
8. **Honrarias (Conquistas)**: medals drawn as fictional patches and plaques (Disciplina, Constância, Precisão, Resistência, Bravura, Bravura Distinta, Honra de Comando). Locked medals look dark; earned ones look metallic with a small accent.
9. **Perfil**: avatar, name, current medal, ranking and group, then the metrics and the medal collection.

## Demo data
- Where real data already exists (plans, missions, sessions, profile), the real data is shown.
- Where there is no data yet (dashboard, ranking, groups, earned medals, simulation results), the brief's sample figures are shown with a small "DEMONSTRAÇÃO" tag. Nothing sample is saved to the database.

## Technical details
- Tokens in `src/styles.css` (oklch conversion of the palette, `--success` green, `grain`/`grid-tech`/`topo` utilities); fonts via `<link>` in `__root.tsx` (swap IBM Plex Sans for Inter).
- New `public-header` with a scroll state; `app-shell` reused for the operational routes.
- Small components: `metric-strip`, `intel-bars`, `operation-sheet`, `dossier-card`, `medal-patch`, `ranking-table`; sample data centralized in `src/lib/demo-data.ts` so it can later be replaced by real queries.
- Images generated into `src/assets/` (armory hero + 4–6 simulation photos).
- Mission Plan logic, server functions, access rules and roles untouched. Head metadata kept or updated per route.
- Check with Playwright on desktop and mobile, signed in.
