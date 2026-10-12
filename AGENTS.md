<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep public pages and authenticated operations separate; public discovery remains indexable while account data stays behind the managed auth gate.
- Use small domain components and shared demo-data modules so database-backed data can replace fixtures without redesigning pages.
- Keep mission-planning behavior in domain components and persist all student progress in owner-scoped Cloud tables, because the matrix, calendar, sessions, and performance share the same state.
- Run privileged plan-management mutations through authenticated server functions with role checks, because hiding controls in the browser is not authorization.
- Simulation cards everywhere come from useSimulationCards (database rows + covers) so admin edits show site-wide; card images stay hidden until loaded to avoid stale-image flashes.
