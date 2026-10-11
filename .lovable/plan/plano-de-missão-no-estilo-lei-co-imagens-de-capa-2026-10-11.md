# Plano de Missão no estilo Lei.co + imagens de capa

Trazer a mecânica do Lei.co (cards da matriz, adicionar/organizar, calendário mensal) com o visual do COMANDO 01, e permitir troca de imagens dos cards de planos e simulados.

## 1. Matriz em cards (como o Lei.co)
- Faixa horizontal com rolagem de cards de missão, numerados (01, 02...), cada um com: disciplina (faixa de cor própria), título, horas estimadas, checkbox de conclusão, fontes com marcação individual, doutrina, alerta "Atenção" e nota pessoal com salvamento automático.
- Barra de progresso no topo ("X de Y missões concluídas · %").
- Arrastar e soltar para reordenar os cards (ordem salva).
- Card final tracejado "+ Adicionar missão" abre janela com o formulário completo: disciplina, assunto, horas, fontes (sigla + descrição + link, adicionar/remover linhas), doutrina e atenção. Mesmo formulário para editar; botão de excluir.
- Quem pode adicionar/editar/organizar: admin/moderador nos planos institucionais; o dono no plano pessoal.
- Visual C01: fundo carvão, bordas finas, vermelho escuro nos detalhes, títulos condensados, códigos em mono; cores de disciplina em tons sóbrios (sem pastéis).

## 2. Calendário igual ao Lei.co
- Cronômetro do dia no topo, navegação por mês, grade de 7 colunas (dom–sáb) com células altas.
- Missões como etiquetas coloridas por disciplina dentro de cada dia; arrastar uma etiqueta para outro dia reagenda.
- Indicadores de "Atrasadas" e "Reforço"; dia atual destacado.
- Clique no dia abre o detalhe: lista de missões com status (Concluída / Pendente / Atrasada N dias), fontes e ações.
- Opção de limpar eventos futuros e redistribuir pelas horas/dia.

## 3. Biblioteca de planos e visibilidade
- Institucionais: aparecem para todos; só abre quem tem acesso liberado (admin/moderador sempre abrem). Sem acesso: card visível com cadeado.
- Pessoais: só o próprio dono vê e edita.
- Conferir e ajustar as regras do banco para garantir isso no servidor.

## 4. Imagens de capa
- Planos institucionais: admin/moderador enviam/trocam a imagem do card.
- Planos pessoais: o dono troca a imagem do seu plano.
- Simulados: admin/moderador trocam a foto de cada card; sem foto enviada, usa a imagem padrão atual.
- Botão "Trocar imagem" sobre o card, visível apenas a quem tem permissão.

## Detalhes técnicos
- Adicionar `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`; reescrever `mission-matrix.tsx` (cards + DnD + formulário `mission-form.tsx`) e `mission-calendar.tsx` (grade mensal + drag nativo para reagendar), mantendo as tabelas atuais (`missions.position`, `mission_progress`, `mission_source_progress`, `mission_notes`, `mission_calendar_events`).
- Migração: coluna `cover_path` em `simulations`; tabela/linhas de simulados passam a ser lidas do banco na página pública (com fallback para a imagem padrão por chave `image`). Se os simulados ainda forem só demonstrativos, criar as linhas no banco a partir dos 6 atuais.
- Bucket público `covers` com pastas `plans/{plan_id}` e `simulations/{id}`; políticas em `storage.objects`: escrita por `has_role admin/moderator` ou pelo dono do plano pessoal.
- Revisar RLS de `study_plans`/`missions`: pessoais `owner_id = auth.uid()`; institucionais SELECT público do card, missões só com `plan_access` ou papel admin/moderador; escrita de missões por admin/moderador ou dono.
- Atualização da capa e reordenação via chamadas autenticadas com checagem de papel no servidor.
- Testes: regras de quem pode editar/ver (pessoal só dono; institucional abre só com acesso).
