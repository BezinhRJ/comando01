# Painel ADM, fotos, celular, Shop 01 e insígnias

## O que será entregue

1. **Painel administrativo** (nova página "Administração", visível só para admin; protegida no sistema, não só na tela)
   - Usuários: lista com nome, e-mail, celular, data de cadastro; promover/remover moderador e admin; liberar ou revogar acesso a planos especiais.
   - Planos e missões: criar, editar, publicar/despublicar e **excluir planos institucionais** (com confirmação). Planos pessoais continuam geridos só pelo dono.
   - Simulados e capas: cadastrar/editar simulados (título, instituição, banca, fase, duração, gratuito, publicado) e trocar a foto.
   - Medalhas: editar nome, descrição, critério, ordem e ativar/desativar.
   - Shop 01: cadastrar produtos de exemplo (nome, preço, imagem, categoria).

2. **Cards de simulados iguais em todo o site**: a página inicial e qualquer outro lugar que mostre simulados passam a usar as mesmas fotos e dados definidos na aba Simulados.

3. **Foto nova sem "piscar" a anterior**: cada troca gera um arquivo novo e o card espera a foto nova carregar; nada de foto antiga aparecendo por cache. Vale para planos, simulados e avatar.

4. **Foto de perfil**: clicar no avatar (perfil e topo da área logada) permite enviar uma imagem; aparece no lugar das iniciais "OP".

5. **Celular obrigatório para contas novas**: campo celular (com máscara brasileira) no cadastro por e-mail; quem entrar pelo Google pela primeira vez preenche o celular antes de continuar. Contas antigas não são obrigadas.

6. **Shop 01**: nova página pública (no menu e no topo do site) com vitrine no visual COMANDO 01, produtos marcados como DEMONSTRAÇÃO e botões sem compra real.

7. **Insígnias das medalhas**: cada medalha ganha um brasão próprio desenhado (escudo, estrela, louros, divisas etc.) no lugar da letra genérica, com versão apagada para bloqueadas.

## Detalhes técnicos

- Banco: coluna `phone` em `profiles` (+ gatilho de cadastro lendo `phone` dos metadados); tabela `shop_products` (leitura pública, escrita admin); `cover_path` em `simulations` e coluna de insígnia em `medals`; políticas de exclusão/edição de `study_plans`, `simulations`, `medals` e `user_roles` para admin via `has_role`.
- Ações sensíveis (papéis, exclusão de plano, listagem de e-mails) em server functions com `requireSupabaseAuth` + checagem de admin; e-mails lidos com cliente privilegiado só após a checagem.
- Rota `/_authenticated/admin` com abas; item no menu só para admin.
- Simulados passam a vir do banco (as 6 demonstrativas inseridas como linhas reais), unificando home e /simulados.
- Caminho de foto sempre com timestamp único + pré-carregamento da imagem antes de exibir.
- Avatar no bucket `avatars` existente, pasta `{userId}/`.
- Insígnias como componentes SVG por código da medalha em `ops.tsx`.
- Testes: regra de quem pode excluir plano (só admin, só institucional) e validação de celular.
