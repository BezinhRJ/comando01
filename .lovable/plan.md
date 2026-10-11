# Plano — Cronograma completo do Lei.co no COMANDO 01

## Objetivo

Transferir toda a capacidade funcional do cronograma do Lei.co para o **Plano de Missão** do COMANDO 01, incluindo experiência do aluno, criação pessoal, gestão administrativa e controles de acesso. A lógica será adaptada ao banco e à arquitetura atuais; nenhum layout, texto de marca, cor ou ativo visual do Lei.co será copiado.

## 1. Modelo completo de Plano de Missão

- Evoluir a estrutura atual `plano → disciplina → missão` para suportar planos institucionais, premium e pessoais.
- Acrescentar às missões: ordem global, carga estimada, fontes/materiais, links de questões, doutrina, alerta operacional e observações.
- Criar ativação individual com data de início, data-alvo e estado ativo.
- Persistir por aluno: conclusão de missão, conclusão por fonte, notas pessoais, agenda e sessões de estudo.
- Manter todo dado pessoal isolado por proprietário e todo conteúdo de gestão protegido por papel administrativo validado no servidor.

## 2. Biblioteca de planos

- Transformar `/plano-de-missao` em uma biblioteca operacional com seções para plano ativo, planos institucionais, planos especiais e planos pessoais.
- Exibir estado, progresso, carga, disciplinas, acesso e ação principal de cada plano.
- Permitir ativar e abrir um plano; planos sem acesso terão prévia segura, sem expor conteúdo restrito pelo banco.
- Criar rota autenticada de detalhe para cada plano, preservando links diretos e metadados próprios.

## 3. Matriz de missões

- Recriar a Matriz com cards/fichas operacionais originais do COMANDO 01.
- Incluir progresso geral, ordem das missões, disciplina, fontes, materiais, doutrina, atenção, notas privadas e conclusão individual.
- Sincronizar conclusão entre Matriz, Calendário e sessões registradas.
- Permitir reordenação e edição somente a proprietários autorizados e gestores.
- Substituir todos os números demonstrativos por dados reais do aluno.

## 4. Calendário e distribuição automática

- Implementar calendário mensal com missões por dia, navegação, detalhes diários e estados de atraso/revisão.
- Distribuir missões pendentes conforme horas disponíveis por dia, respeitando a ordem e pulando domingos, como no Lei.co.
- Permitir mover uma missão entre dias e deslocar pendências em `−7`, `−1`, `+1` e `+7` dias.
- Permitir limpar apenas pendências ou toda a agenda, com confirmação clara e preservação correta do histórico.
- Adaptar o calendário para celular sem ocultar missões ou controles essenciais.

## 5. Cronômetro e registro de sessão

- Adicionar cronômetro persistente entre abas, com iniciar, pausar, continuar e encerrar.
- Ao encerrar, abrir o registro da operação para distribuir/ajustar tempo, questões e acertos por missão estudada.
- Salvar sessões reais e atualizar agenda, conclusão, tempo estudado e progresso.
- Evitar gamificação e XP do Lei.co; a recompensa visual seguirá medalhas e linguagem operacional já previstas no COMANDO 01.

## 6. Desempenho e ciclo de revisão

- Calcular conclusão geral, missões concluídas, sessões, tempo, questões e precisão apenas com dados reais.
- Exibir desempenho por disciplina, histórico por missão e evolução entre tentativas.
- Comparar com média coletiva somente quando houver volume e permissão suficientes; sem dados, mostrar estado vazio honesto.
- Sinalizar missões abaixo do limite configurável e permitir agendar revisão para o próximo dia útil.
- Integrar esses resultados à Intel Acadêmica sem gerar análises fictícias.

## 7. Criação pessoal

- Permitir ao aluno criar, editar e excluir seus próprios Planos de Missão.
- Incluir capa opcional, nome, categoria, disciplinas, missões, fontes, carga e ordem.
- Permitir duplicar um plano autorizado como cópia pessoal, preservando o original.
- Deixar limites de quantidade e regras comerciais configuráveis, sem fixar a regra específica do Lei.co.

## 8. Gestão administrativa

- Criar uma área de gestão protegida para listar planos, disciplinas, missões, quantidade de alunos ativos e estado de publicação.
- Permitir criar, editar, publicar/despublicar, duplicar e excluir conteúdo institucional.
- Incluir gestão da estrutura interna do plano e visualização do progresso de alunos autorizados.
- Registrar papéis em tabela separada e validar toda ação administrativa no servidor; nenhuma permissão dependerá do navegador.

## 9. Acesso e oferta comercial

- Adaptar os estados gratuito, especial/premium e acesso individual à futura oferta do COMANDO 01.
- Implementar as regras de visibilidade e autorização no banco, não apenas na interface.
- Criar bloqueios e chamadas visuais coerentes com a marca, sem copiar “Diamante”, planos ou textos comerciais do Lei.co.
- Manter preços, nomes de planos e checkout como configuração pendente até serem definidos para o COMANDO 01; a estrutura ficará pronta sem inventar valores.

## 10. Identidade COMANDO 01

- Usar carvão, grafite, metal, off-white e vermelho escuro já definidos no projeto.
- Traduzir “cronograma” para a linguagem de **Plano de Missão**, “tópicos” para **missões**, “sessões” para **operações de estudo** e “revisões” para **missões de reforço**.
- Criar componentes menores para biblioteca, matriz, missão, agenda, cronômetro, sessão, desempenho e gestão.
- Não copiar cards, proporções, tipografia, paleta sage/cream, ilustrações ou identidade do Lei.co.

## 11. Migração, testes e validação

- Aplicar uma migração aditiva no Lovable Cloud, preservando as tabelas atuais e os dados existentes.
- Incluir permissões explícitas e políticas por proprietário/papel em todas as novas tabelas.
- Criar conteúdo institucional inicial suficiente para a primeira visualização, mantendo dados pessoais vazios até o uso real.
- Testar ativação, conclusão idempotente, progresso derivado, fontes, notas, distribuição do calendário, registro de sessão, revisão, criação pessoal e permissões administrativas.
- Validar no navegador a jornada completa em desktop e celular: biblioteca → ativação → Matriz → Calendário → sessão → Desempenho → criação pessoal → gestão.

## Detalhes técnicos

- Reutilizar os algoritmos confirmados do Lei.co, mas reimplementá-los nos componentes e tokens do COMANDO 01.
- Usar consultas autenticadas com cache para leituras e funções protegidas no servidor para operações administrativas e duplicação profunda.
- Criar tabelas equivalentes para ativações, fontes concluídas, notas, eventos e sessões; ampliar planos e missões de forma aditiva.
- O limiar inicial de revisão seguirá os **60%** usados pelo Lei.co, armazenado como configuração editável para não virar regra irreversível.
- Não transferir registros privados do banco do Lei.co; somente estrutura, regras e comportamento. Conteúdo privado exigiria exportação autorizada separada.
