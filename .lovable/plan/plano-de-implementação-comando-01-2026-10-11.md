# Plano de implementação — COMANDO 01

## Objetivo desta entrega

Construir a primeira versão real da plataforma COMANDO 01, com uma área pública cinematográfica e uma Base autenticada do aluno. As imagens anexadas serão usadas exclusivamente para compreender densidade, hierarquia e fluxos; nenhum layout, componente, ícone, proporção, texto ou imagem será replicado.

## 1. Identidade original e sistema visual

- Criar uma linguagem própria de centro de operações premium: preto, carvão, grafite, metal, off-white e vermelho escuro aplicado somente em ações, estados e detalhes.
- Usar tipografia condensada e industrial nos títulos, combinada com uma sans-serif limpa no sistema.
- Adotar linhas técnicas, coordenadas, grids, textura discreta e códigos como `C01 // OPS-014`, sem neon, excesso de HUD, estética de jogo ou caricatura militar.
- Manter o símbolo como placeholder tipográfico `C01`, com espaço preparado para o arquivo oficial futuro. Não criar uma nova caveira.
- Gerar uma imagem inédita para a abertura: estação tática/armory premium, pegboard, carabina cenográfica e equipamentos, sem pessoas, brasões ou marcas oficiais. As imagens enviadas não serão incorporadas.
- Criar movimentos sutis, transições e parallax mínimo, respeitando redução de movimento.

## 2. Área pública

- **Home `/`**: cabeçalho transparente que ganha fundo no scroll; abertura cinematográfica com o texto e CTAs definidos; visão geral da plataforma; carreiras com identidade neutra; destaques de simulados, plano de missão, Intel e ranking; rodapé.
- Usar apenas placeholders neutros para Polícia Federal, PRF, Polícia Civil, Polícia Penal e Guardas Municipais, sem brasões oficiais.
- Criar páginas públicas coerentes para os links principais necessários, evitando links sem destino; recursos exclusivos direcionam para autenticação.
- Incluir títulos e descrições próprios para compartilhamento e busca em cada página.

## 3. Acesso e perfil real

- Ativar o Lovable Cloud para contas, banco de dados e armazenamento.
- Implementar cadastro e entrada por **e-mail/senha e Google**, confirmação de e-mail, saída segura, recuperação de senha e página pública para definir a nova senha.
- Manter `/login` como entrada solicitada e uma rota pública de retorno compatível com o fluxo do Google.
- Proteger toda a Base e retornar o aluno ao destino pretendido após entrar.
- Criar perfil completo vinculado à conta: nome de exibição, avatar, apresentação curta, medalha atual e visibilidade pública.
- Atualizar a navegação conforme a sessão: entrar/criar conta quando desconectado; Base, perfil e sair quando conectado.

## 4. Estrutura da Base autenticada

- Criar um layout operacional próprio, com navegação recolhível e acesso a **Base, Simulados, Plano de Missão, Intel, Ranking, Grupos, Conquistas e Perfil**; configurações ficam no menu do usuário.
- **Base `/dashboard`**: saudação, resumo de desempenho, andamento de missões, sequência, questões, simulados, medalha e posições; Intel Acadêmica; desempenho; últimas operações e atalhos.
- **Intel**: destacar forças, pontos críticos, evolução e tendência. A lógica ficará preparada para calcular somente a partir de tentativas reais; a visualização inicial terá fixtures explicitamente identificadas como demonstração, sem apresentar números fictícios como análise real do aluno.
- Gráficos monocromáticos e discretos para aproveitamento, evolução e desempenho por disciplina.
- Garantir adaptação completa para notebook, tablet e celular sem ocultar informações essenciais.

## 5. Simulados

- **Listagem `/simulados`** com cards originais em formato de ficha operacional/dossiê, pesquisa, favoritos e filtros por carreira, instituição, banca, fase, gratuidade e situação.
- Criar dados demonstrativos substituíveis e fotografias próprias/neutras, sem marcas ou brasões oficiais.
- Preparar as rotas de detalhe, execução e debriefing com estrutura inicial coerente, sem inventar regras definitivas de prova.
- Detalhe: informações da operação e ação principal. Execução: ambiente limpo com questões demonstrativas, navegação e revisão. Debriefing: resumo visual demonstrativo e estrutura para futuras métricas reais.
- Não implementar nesta fase regras avançadas de cronômetro, correção, pontuação ou ranking competitivo como se fossem definitivas.

## 6. Plano de Missão baseado no Lei.co

- Reaproveitar somente a arquitetura funcional confirmada no projeto Lei.co: `plano → disciplina → missão`, conclusão individual idempotente e progresso derivado de itens concluídos.
- **Plano de Missão `/plano-de-missao`**: visão básica por disciplinas, missões ordenadas, status, tempo previsto e marcação individual de conclusão.
- Manter calendário avançado, sessões cronometradas, revisões, comparativos, paywall e administração de conteúdo para fases futuras.
- Aplicar exclusivamente a identidade COMANDO 01; nenhum visual ou ativo do Lei.co será copiado.

## 7. Ranking, grupos, conquistas e perfil

- **Ranking `/ranking`** com abas Geral e Grupo, exibindo posição, avatar, nome, pontuação, aproveitamento, operações e medalha.
- **Grupos `/grupos`** com grupo atual, membros, atividade e estatísticas básicas. A estrutura permitirá evolução futura, mas competição grupo contra grupo não será implementada.
- **Conquistas `/conquistas`** com Medalhas de Honra e conquistas especiais editáveis, usando símbolos geométricos próprios — nunca insígnias policiais ou militares oficiais.
- **Perfil `/perfil`** com edição dos dados pessoais e avatar, estatísticas demonstrativas, medalha atual e coleção.
- Criar uma visualização pública compartilhável do perfil, respeitando a opção de visibilidade do aluno.

## 8. Dados e segurança

- Estruturar o banco para perfis, disciplinas, simulados, questões, tentativas/respostas, planos, missões/progresso, grupos/membros, medalhas/conquistas e estatísticas.
- Popular somente catálogos e conteúdo demonstrativo necessários à primeira visualização; dados privados pertencem ao aluno autenticado.
- Aplicar permissões por proprietário em todas as informações pessoais e permissões públicas somente onde forem necessárias para rankings e perfis visíveis.
- Perfis serão criados automaticamente no cadastro. Qualquer papel administrativo futuro ficará em tabela separada, nunca no perfil.
- Critérios de medalhas permanecem editáveis; os exemplos do briefing serão fixtures iniciais, não regras irreversíveis.

## 9. Componentes e qualidade

- Criar componentes pequenos e reutilizáveis para cabeçalhos, navegação, cards de operação/missão/desempenho, Intel, medalhas, rankings, estados e progresso.
- Usar conteúdo em português do Brasil, acessibilidade por teclado, contraste adequado, estados vazios e mensagens claras.
- Adicionar testes focados em proteção de acesso, propriedade dos dados, conclusão individual de missão e cálculo de progresso.
- Validar a experiência central em desktop e mobile: home → criar conta/entrar → Base → Simulados → Plano de Missão → Perfil → sair.

## Limites desta primeira entrega

- Inclui a estrutura real, autenticação, perfis persistidos e as nove superfícies prioritárias do briefing.
- Usa conteúdo demonstrativo onde as regras de negócio ainda não foram definidas.
- Não inclui pagamentos, planos comerciais, painel administrativo, competição entre grupos nem motor definitivo de correção/ranking.
- Intel Acadêmica e estatísticas passam a usar somente resultados reais quando houver tentativas reais; até lá, o modo demonstrativo ficará claramente sinalizado.