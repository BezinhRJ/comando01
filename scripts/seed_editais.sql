-- =============================================================
-- SEED: Planos de Estudo (Editais Verticalizados) - COMANDO 01
-- Gerado em 2026-11-30
-- =============================================================

-- -------------------------
-- 1. MAGISTRATURA ESTADUAL (ENAM 2026.2)
-- -------------------------
INSERT INTO public.study_plans (code, title, description, category, access_level, is_published)
VALUES (
  'ENAM-2026',
  'Magistratura Estadual — ENAM 2026.2',
  'Exame Nacional da Magistratura (ENAM) organizado pela FGV/Enfam. 80 questões objetivas, 5 horas, prova em 29/nov/2026. Disciplinas ponderadas: Constitucional (16q), Civil e Proc. Civil e Penal (12q cada), Administrativo (10q), Empresarial, DH e Noções Gerais (6q cada). Aprovação habilitante para todos os concursos de juiz do país.',
  'MAGISTRATURA',
  'FREE',
  true
)
ON CONFLICT (code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  is_published = EXCLUDED.is_published,
  updated_at = now();

WITH plan AS (SELECT id FROM public.study_plans WHERE code = 'ENAM-2026')
INSERT INTO public.missions (plan_id, code, title, description, estimated_minutes, position)
SELECT plan.id, m.code, m.title, m.description, m.estimated_minutes, m.position
FROM plan, (VALUES
  ('ENAM-01','Direito Constitucional','Teoria da Constituição e neoconstitucionalismo. Poder Constituinte. Direitos e garantias fundamentais (direitos individuais, sociais, coletivos, políticos, nacionalidade). Remédios constitucionais. Organização dos Poderes (Executivo, Legislativo, Judiciário). CNJ e garantias da magistratura. Controle de constitucionalidade (difuso e concentrado, ADI, ADC, ADPF, ADO). Ordem econômica e social. Direito Constitucional Tributário e do Trabalho. Processo Penal constitucional. Atualidades jurisprudenciais do STF.',1200,1),
  ('ENAM-02','Direito Civil','Parte Geral (pessoas, bens, fatos e negócios jurídicos, prescrição e decadência). Obrigações e contratos (teoria geral, contratos em espécie, responsabilidade civil). Direito das Coisas (posse, propriedade, direitos reais limitados, usucapião). Família (casamento, união estável, filiação, alimentos, guarda, tutela, curatela). Sucessões (legítima, testamentária, inventário). CDC e superendividamento.',1200,2),
  ('ENAM-03','Direito Processual Civil','Jurisdição, competência e partes. Tutelas de urgência e da evidência. Processo de conhecimento: procedimentos, sentença e coisa julgada. Recursos. Cumprimento de sentença e execução. Procedimentos especiais. Sistema de precedentes (art. 489 CPC, IRDR, IAC). Ordem dos processos no STJ e STF.',1200,3),
  ('ENAM-04','Direito Penal','Teoria Geral do Crime (tipicidade, ilicitude, culpabilidade). Iter criminis e concurso de agentes. Teoria da pena. Extinção da punibilidade. Crimes em espécie (pessoa, patrimônio, dignidade sexual, administração pública, fé pública). Leis especiais: drogas, hediondos, violência doméstica, organização criminosa, lavagem de capitais.',1200,4),
  ('ENAM-05','Direito Administrativo','Princípios e regime jurídico-administrativo. Atos administrativos. Poderes da administração. Organização administrativa (direta, indireta, agências). Licitações (Lei 14.133/2021). Contratos administrativos. Serviços públicos. Responsabilidade civil do Estado. Controle da administração. Improbidade administrativa (Lei 8.429/92). Agentes públicos (Lei 8.112/90).',1000,5),
  ('ENAM-06','Direito Empresarial','Teoria geral da empresa e empresário. Sociedades (simples, limitada, anônima). Títulos de crédito (cheque, duplicata, nota promissória, letra de câmbio). Recuperação judicial, extrajudicial e falência. Contratos mercantis. Sistema Financeiro Nacional.',600,6),
  ('ENAM-07','Direitos Humanos','Teoria geral e histórico dos Direitos Humanos. Sistemas internacionais de proteção (ONU, OEA). Convenção Americana sobre Direitos Humanos (Pacto de San José). Direitos humanos na CF/88. Jurisprudência da Corte IDH. Regras de Mandela (pessoas presas). Uso da força e armas de fogo.',600,7),
  ('ENAM-08','Noções Gerais de Direito e Formação Humanística','Ética e deontologia da magistratura. Filosofia do direito. Sociologia jurídica. Psicologia judiciária. Teoria geral do direito. Hermenêutica jurídica. Direitos humanos e democracia.',600,8)
) AS m(code, title, description, estimated_minutes, position)
ON CONFLICT (plan_id, code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes,
  position = EXCLUDED.position;

-- -------------------------
-- 2. DELEGADO PCERJ (Polícia Civil RJ)
-- -------------------------
INSERT INTO public.study_plans (code, title, description, category, access_level, is_published)
VALUES (
  'DELEGADO-PCERJ',
  'Delegado de Polícia — PCERJ (Rio de Janeiro)',
  'Concurso para Delegado de Polícia da PCERJ. Banca FGV. Prova objetiva com 6 pontos sorteados por disciplina. Disciplinas: Direito Penal, Proc. Penal, Administrativo, Constitucional, Civil e Medicina Legal. Alta incidência de criminologia e leis especiais. Inclui prova prática e oral.',
  'DELEGADO',
  'FREE',
  true
)
ON CONFLICT (code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  is_published = EXCLUDED.is_published,
  updated_at = now();

WITH plan AS (SELECT id FROM public.study_plans WHERE code = 'DELEGADO-PCERJ')
INSERT INTO public.missions (plan_id, code, title, description, estimated_minutes, position)
SELECT plan.id, m.code, m.title, m.description, m.estimated_minutes, m.position
FROM plan, (VALUES
  ('DPCERJ-01','Direito Penal','Fundamentos, fontes e princípios do Direito Penal. Teorias da conduta (causalismo, finalismo, funcionalismo). Tipicidade, ilicitude e culpabilidade. Erros (tipo, proibição, permissão, sobre a pessoa, na execução). Iter criminis e concurso de pessoas. Concurso de crimes e crime continuado. Penas e sua aplicação. Extinção da punibilidade. Ação penal. Norma penal no tempo e no espaço. Crimes contra a pessoa, patrimônio, dignidade sexual, família, paz pública, fé pública e administração pública. Criminologia (escolas, teorias, vitimologia, política criminal). Leis especiais: abuso de autoridade (13.869/19), drogas (11.343/06), hediondos (8.072/90), organização criminosa (12.850/13), tortura (9.455/97), armas (10.826/03), violência doméstica (11.340/06), lavagem de capitais (9.613/98), tráfico de pessoas, ECA (8.069/90), trânsito (CTB), interceptações (9.296/96), ambientais (9.605/98).',2400,1),
  ('DPCERJ-02','Direito Processual Penal','Investigação criminal e inquérito policial. Polícia judiciária (art. 144 CF). Prisões cautelares: flagrante, preventiva e temporária. Medidas cautelares diversas da prisão. Relaxamento, liberdade provisória e revogação. Prova: conceito, meios, cadeia de custódia, ilicitude. Busca e apreensão. Interceptação telefônica. Garantias constitucionais e tratados (Pacto de San José, PIDCP). Habeas corpus e mandado de segurança. Nulidades processuais. Juizados especiais criminais. Crimes hediondos. Controle externo da atividade policial. Prazos no inquérito. Crimes de repercussão interestadual. Leis especiais: organização criminosa, drogas, violência doméstica, armas, abuso de autoridade, investigação criminal pelo delegado (13.964/19 — Pacote Anticrime).',2000,2),
  ('DPCERJ-03','Direito Administrativo','Conceito, fontes e princípios (LIMPE + implícitos). Atos administrativos: elementos, atributos, espécies, anulação, revogação, convalidação e motivação. Poderes administrativos: hierárquico, disciplinar, regulamentar e de polícia. Organização administrativa: direta, indireta (autarquias, fundações, EP, SEM), agências reguladoras e OS/OSCIP. Licitações (Lei 14.133/21): princípios, modalidades, dispensa e inexigibilidade. Contratos administrativos. Bens públicos. Agentes públicos: cargos, concurso, estágio probatório, estabilidade, deveres e regime disciplinar. Responsabilidade civil do Estado. Intervenção do Estado na propriedade (desapropriação, tombamento, servidão). Controle da administração. Improbidade (Lei 8.429/92). Processo administrativo (Lei 9.784/99 e Lei estadual RJ 5.427/2009). LINDB. Lei estadual 3.586/2001.',1800,3),
  ('DPCERJ-04','Direito Constitucional','Teoria da Constituição e poder constituinte. Direitos e garantias fundamentais (eficácia, destinatários, direitos sociais, remédios constitucionais). Controle de constitucionalidade (difuso e concentrado: ADI, ADC, ADO, ADPF, ADI interventiva). Organização do Estado: União, estados, municípios, DF. Separação dos Poderes. Congresso Nacional e processo legislativo. Presidente da República. Poder Judiciário. Funções essenciais à Justiça. Segurança pública (art. 144 CF): polícia federal, civil, militar, rodoviária federal, ferroviária federal, guardas municipais. Defesa do Estado: estado de defesa e sítio, Forças Armadas. Ordem econômica e social. Tratados internacionais de direitos humanos.',1800,4),
  ('DPCERJ-05','Direito Civil','Direito civil-constitucional. Pessoa natural (personalidade, capacidade, nascituro, direitos da personalidade, LGPD). Pessoa jurídica e desconsideração. Negócios jurídicos (validade, nulidade, anulabilidade, prescrição, decadência). Obrigações e contratos. Responsabilidade civil. Propriedade, posse e usucapião. Direitos reais sobre coisa alheia. Família (casamento, união estável, filiação, multiparentalidade, alienação parental). Alimentos. Tutela e curatela. Sucessões. Títulos de crédito. Recuperação e falência. CDC e superendividamento. ECA.',1800,5),
  ('DPCERJ-06','Medicina Legal','Introdução (corpo de delito, cadeia de custódia, documentos médico-legais, identificação, bancos de perfis genéticos e biométricos). Tanatologia (morte, cronologia, cadáver, exumação, causa médica e jurídica, perinecroscopia). Traumatologia (agentes lesivos físicos — contundentes, cortantes, perfurantes —, armas de fogo e balística, explosivos, ação térmica, baropatias, energia elétrica). Asfixiologia (tipos de asfixia mecânica). Sexologia (crimes sexuais, gravidez, parto, puerpério, aborto, infanticídio, parafilias, cadastro de condenados). Toxicologia (cáusticos, drogadição, embriaguez). Psiquiatria e psicologia forense (imputabilidade, capacidade).',1200,6)
) AS m(code, title, description, estimated_minutes, position)
ON CONFLICT (plan_id, code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes,
  position = EXCLUDED.position;

-- -------------------------
-- 3. DELEGADO PCDF (Polícia Civil DF)
-- -------------------------
INSERT INTO public.study_plans (code, title, description, category, access_level, is_published)
VALUES (
  'DELEGADO-PCDF',
  'Delegado de Polícia — PCDF (Distrito Federal)',
  'Concurso para Delegado PCDF, organizado pelo Cebraspe. 120 questões objetivas. Disciplinas: Administrativo, Constitucional, Civil/Empresarial, Penal, Tributário, Medicina Legal (nova inclusão), Proc. Penal e Ambiental. Inclui provas dissertativa, prática, TAF e oral. Legislação específica: Lei 4.878/65, Dec.-Lei 2.266/85, Lei 9.264/96 e Regimento Interno PCDF.',
  'DELEGADO',
  'FREE',
  true
)
ON CONFLICT (code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  is_published = EXCLUDED.is_published,
  updated_at = now();

WITH plan AS (SELECT id FROM public.study_plans WHERE code = 'DELEGADO-PCDF')
INSERT INTO public.missions (plan_id, code, title, description, estimated_minutes, position)
SELECT plan.id, m.code, m.title, m.description, m.estimated_minutes, m.position
FROM plan, (VALUES
  ('DPCDF-01','Direito Administrativo e Legislação Complementar','Princípios, atos administrativos, poderes da administração, organização da administração pública, serviços públicos, licitações (Lei 14.133/21), contratos, bens públicos, responsabilidade civil do Estado, controle da administração, improbidade. Legislação complementar PCDF: Lei 4.878/65, Dec.-Lei 2.266/85, Lei 9.264/96, Decreto 30.490/2009 (Regimento Interno PCDF).',1800,1),
  ('DPCDF-02','Direito Constitucional e Legislação Complementar','Teoria da Constituição, poder constituinte, direitos fundamentais, controle de constitucionalidade, organização dos Poderes, segurança pública (art. 144 CF), organização e manutenção da PCDF. Geopolítica do DF. Art. 5º CF/88 e Capítulo V Seção I (Polícia Civil DF).',1800,2),
  ('DPCDF-03','Direito Civil/Empresarial e Legislação Complementar','Parte Geral, obrigações, contratos, responsabilidade civil, direitos reais, família e sucessões (Código Civil). Empresário e sociedades, títulos de crédito, recuperação e falência (Código Comercial e legislação esparsa).',1600,3),
  ('DPCDF-04','Direito Penal e Legislação Complementar','Teoria Geral do Crime (tipicidade, ilicitude, culpabilidade, iter criminis, concurso de pessoas e de crimes). Penas e extinção da punibilidade. Crimes em espécie (Código Penal). Leis especiais: drogas, hediondos, organização criminosa, violência doméstica, lavagem, abuso de autoridade, ECA, armas, tortura, trânsito, ambientais.',2000,4),
  ('DPCDF-05','Direito Tributário e Legislação Complementar','Sistema Tributário Nacional. Fontes do direito tributário. Obrigação tributária. Crédito tributário (lançamento, suspensão, extinção, exclusão). Responsabilidade tributária. Competência e imunidades. Impostos federais (IR, IPI, IOF, ITR, II, IE). Crimes tributários (Lei 8.137/90). Código Tributário Nacional.',1200,5),
  ('DPCDF-06','Medicina Legal','Introdução e documentos médico-legais. Tanatologia. Traumatologia (física, balística, explosivos). Asfixiologia. Sexologia forense. Toxicologia. Psiquiatria forense e imputabilidade. Cadeia de custódia.',1200,6),
  ('DPCDF-07','Direito Processual Penal e Legislação Complementar','Inquérito policial (histórico, natureza, procedimento, atribuição). Prisões. Prova. Busca e apreensão. Ação penal. Sujeitos processuais. Procedimentos (comum e especial). Nulidades. Habeas corpus. Medidas cautelares. Interceptação telefônica. Juizados especiais. Leis especiais processuais.',1800,7),
  ('DPCDF-08','Direito Ambiental e Legislação Complementar','Princípios do direito ambiental. Competências em matéria ambiental. Poder de polícia ambiental. Licenciamento ambiental. Responsabilidade por danos ambientais. Política Nacional do Meio Ambiente (Lei 6.938/81). Crimes ambientais (Lei 9.605/98). Áreas protegidas e florestas. Biodiversidade. Estudo de Impacto Ambiental.',1000,8)
) AS m(code, title, description, estimated_minutes, position)
ON CONFLICT (plan_id, code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes,
  position = EXCLUDED.position;

-- -------------------------
-- 4. DELEGADO PF (Polícia Federal)
-- -------------------------
INSERT INTO public.study_plans (code, title, description, category, access_level, is_published)
VALUES (
  'DELEGADO-PF',
  'Delegado de Polícia Federal — PF',
  'Concurso para Delegado da Polícia Federal. Banca Cebraspe. 13 disciplinas na prova objetiva + peça prática e parecer jurídico. Destaque para Direito Internacional Público, Direito Empresarial, Criminologia, Direito Previdenciário e Direito Ambiental — disciplinas exclusivas deste concurso. Atribuições constitucionais da PF (art. 144 §§ 1º e 4º).',
  'DELEGADO',
  'FREE',
  true
)
ON CONFLICT (code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  is_published = EXCLUDED.is_published,
  updated_at = now();

WITH plan AS (SELECT id FROM public.study_plans WHERE code = 'DELEGADO-PF')
INSERT INTO public.missions (plan_id, code, title, description, estimated_minutes, position)
SELECT plan.id, m.code, m.title, m.description, m.estimated_minutes, m.position
FROM plan, (VALUES
  ('DPF-01','Direito Administrativo','Princípios e regime jurídico. Organização administrativa (centralização, descentralização, direta e indireta). Atos administrativos. Poderes da administração. Serviços públicos. Licitações e contratos. Controle da administração (judicial, parlamentar, interno). Agentes públicos (Lei 8.112/90 e carreira PF: Leis 9.654/98, 12.855/13, 13.712/18 e Dec. 8.282/14). Responsabilidade civil do Estado. Fiscalização da segurança privada (Lei 14.967/2024). Atribuições constitucionais da PF.',1600,1),
  ('DPF-02','Direito Constitucional','Teoria da Constituição. Poder Constituinte. Direitos e garantias fundamentais. Remédios constitucionais. Organização dos Poderes. Atribuições constitucionais da PF (art. 144 §§ 1º e 4º). Defesa do Estado e Forças Armadas. Ordem social. Controle de constitucionalidade.',1600,2),
  ('DPF-03','Direitos Humanos','Teoria geral e histórico. Sistemas internacionais de proteção (ONU e OEA). Convenção Americana (Pacto de San José). Declaração Universal. Convenção sobre Genocídio, Refugiados, Discriminação Racial, Tortura. Regras de Mandela. Uso da força. Direitos humanos na CF/88. Cooperação policial internacional.',1000,3),
  ('DPF-04','Direito Civil','Introdução ao direito brasileiro. Pessoas (natural e jurídica). Posse e propriedade. Responsabilidade civil. Atividade empresarial e obrigações. LGPD.',1200,4),
  ('DPF-05','Direito Processual Civil','Jurisdição e competência. Remédios constitucionais. Tutelas de urgência e da evidência. Formação, suspensão e extinção do processo. Cooperação jurídica internacional (arts. 26-41 CPC).',800,5),
  ('DPF-06','Direito Empresarial','Origem e fontes do direito comercial. Empresário e atividade empresarial. Títulos de crédito. Direito societário. Recuperação judicial e falência. Contratos mercantis. Sistema Financeiro Nacional.',1000,6),
  ('DPF-07','Direito Internacional Público e Cooperação Internacional','Conceito, fontes e princípios do direito internacional. Tratados internacionais (celebração, vigência, invalidade, extinção). Personalidade internacional. Responsabilidade internacional do Estado. Proteção internacional dos direitos humanos. Domínio público internacional. Solução pacífica de conflitos. Cooperação policial e jurídica internacional. Legislação: Lei 13.445/2017 (Migração), Decretos 154/91, 3.468/2000, 5.015-17/04, 5.687/2006, 5.941/2006, 6.340/2008, 8.833/2016, 12.337/2024.',1200,7),
  ('DPF-08','Direito Penal','Princípios básicos. Teoria Geral do Crime (tipicidade, ilicitude, culpabilidade, iter criminis, concurso de agentes). Concurso de crimes e crime continuado. Penas e extinção da punibilidade. Ação penal. Crimes em espécie (Código Penal). Leis especiais: drogas, hediondos, organização criminosa, lavagem de capitais, violência doméstica, abuso de autoridade, tortura, armas, ECA, tráfico de pessoas.',2000,8),
  ('DPF-09','Direito Processual Penal','Princípios. Inquérito policial e atribuições da PF (arts. 6º e 13 CPP). Ação penal. Sujeitos do processo. Prova (meios de prova, provas ilícitas, preservação do local de crime, busca e apreensão). Prisões. Medidas cautelares. Interceptação. Identificação criminal. TCO (Lei 9.099/95). Processos de leis especiais (drogas, lavagem). Cooperação penal internacional.',2000,9),
  ('DPF-10','Criminologia','Conceito, objeto e métodos. Escolas criminológicas (clássica, positivista, sociológicas). Teorias da criminalidade (desorganização social, strain, labeling, broken windows). Vitimologia. Política criminal. Prevenção do crime (primária, secundária, terciária). Relação com o direito penal.',1000,10),
  ('DPF-11','Direito Previdenciário','Seguridade social (saúde, previdência e assistência). Custeio (contribuições e bases de cálculo). Regime Geral de Previdência Social (RGPS): benefícios, carências e prazos. Prazos decadenciais e prescricionais. Crimes previdenciários (Lei 9.983/2000). Regimes próprios (RPPS).',1200,11),
  ('DPF-12','Direito Financeiro e Tributário','Finanças públicas e orçamento (LOA, LDO, PPA). Receita e despesa pública. Dívida pública. Sistema Tributário Nacional. Fontes. Obrigação e crédito tributário. Competência tributária e imunidades. Impostos federais. Imposto de renda. Administração tributária. Crimes contra a ordem tributária.',1200,12),
  ('DPF-13','Direito Ambiental','Princípios ambientais. Competências em matéria ambiental. Poder de polícia ambiental. Licenciamento ambiental (EIA/RIMA). Responsabilidade por danos. Política Nacional do Meio Ambiente (Lei 6.938/81). Crimes ambientais (Lei 9.605/98, capítulos III e V). Biodiversidade, florestas e áreas protegidas.',1000,13)
) AS m(code, title, description, estimated_minutes, position)
ON CONFLICT (plan_id, code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes,
  position = EXCLUDED.position;

-- -------------------------
-- 5. PRF (Policia Rodoviária Federal)
-- -------------------------
INSERT INTO public.study_plans (code, title, description, category, access_level, is_published)
VALUES (
  'PRF-POLICIAL',
  'Agente — Polícia Rodoviária Federal (PRF)',
  'Concurso PRF — cargo de Policial Rodoviário Federal. Prova com 14 disciplinas. Destaque para Legislação de Trânsito (CTB e Resoluções CONTRAN), Física (cinemática e leis de Newton) e Geopolítica Brasileira. Disciplinas: Português, Raciocínio Lógico-Matemático, Informática, Física, Ética, Geopolítica, Inglês/Espanhol, Legislação de Trânsito, Direito Administrativo, Constitucional, Penal, Proc. Penal, Legislação Especial e Direitos Humanos.',
  'PRF',
  'FREE',
  true
)
ON CONFLICT (code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  is_published = EXCLUDED.is_published,
  updated_at = now();

WITH plan AS (SELECT id FROM public.study_plans WHERE code = 'PRF-POLICIAL')
INSERT INTO public.missions (plan_id, code, title, description, estimated_minutes, position)
SELECT plan.id, m.code, m.title, m.description, m.estimated_minutes, m.position
FROM plan, (VALUES
  ('PRF-01','Língua Portuguesa','Interpretação de textos de diversos gêneros e tipos textuais. Ortografia oficial. Coesão textual: referenciação, conectores, tempos e modos verbais. Estrutura morfossintática: classes de palavras, coordenação e subordinação, pontuação, concordância, regência, crase e colocação pronominal. Reescrita de frases e parágrafos. Redação oficial: aspectos gerais, finalidade dos expedientes e adequação da linguagem.',600,1),
  ('PRF-02','Raciocínio Lógico-Matemático','Equações, funções (afim, quadrática, exponencial e logarítmica) e sistemas lineares. Razão, proporção, regra de três simples e composta, porcentagem. Sequências, progressões aritmética e geométrica. Contagem (combinatória), probabilidade, estatística, médias e desvios. Teoria dos conjuntos. Figuras planas e espaciais, escalas, plantas e mapas. Métricas: áreas, volumes e estimativas. Estruturas lógicas e proposições.',600,2),
  ('PRF-03','Informática','Internet e intranet: navegadores, e-mail, buscas, redes sociais e ferramentas colaborativas. Sistema operacional Windows e acesso remoto. Transformação digital: IoT, Big Data e inteligência artificial. Segurança: vírus, worms, phishing, antivírus, firewall, VPN. Computação em nuvem.',400,3),
  ('PRF-04','Física','Cinemática escalar e vetorial e movimento circular. Leis de Newton (1ª, 2ª e 3ª). Trabalho, potência e energia (cinética, potencial e atrito). Conservação de energia. Quantidade de movimento, impulso e colisões.',600,4),
  ('PRF-05','Ética no Serviço Público','Conceitos de ética, moral, princípios, valores e integridade na função pública. Moralidade administrativa, deveres do servidor e governança pública federal. Códigos de ética e de conduta, comissões de ética. Transparência e acesso à informação. Conflitos de interesse e nepotismo.',400,5),
  ('PRF-06','Geopolítica Brasileira','Nação, território e organização do Estado. Divisão inter-regional do trabalho e da produção. Estrutura urbana, metrópoles, distribuição populacional e migrações. Indústria, agricultura e infraestrutura de transportes. Internacionalização da economia. Gestão ambiental, biomas e ecossistemas.',400,6),
  ('PRF-07','Língua Estrangeira (Inglês ou Espanhol)','Compreensão de textos escritos. Itens gramaticais relevantes para a compreensão: vocabulário contextual, tempos verbais, conectores e estruturas básicas.',300,7),
  ('PRF-08','Legislação de Trânsito','Código de Trânsito Brasileiro (Lei 9.503/97) e alterações, incluindo Lei 14.071/2020. Lei 5.970/1973. Resoluções do CONTRAN: veículos novos, equipamentos obrigatórios, identificação e sinalização, limites de peso e dimensões, combinações de carga, iluminação e vidros, transporte de cargas, fiscalização por videomonitoramento, tempo de direção, fiscalização de velocidade, infrações, placas, formação de condutores, registro de veículos e acidentes.',900,8),
  ('PRF-09','Direito Administrativo','Organização administrativa: centralização, descentralização, direta e indireta. Atos administrativos: conceito, requisitos, atributos e espécies. Agentes públicos, cargos e Lei 8.112/90 (e carreira PRF: Leis 9.654/98, 12.855/13 e 13.712/18, Dec. 8.282/14). Poderes administrativos: hierárquico, disciplinar, regulamentar e de polícia. Licitação: princípios, contratação direta, modalidades, tipos e procedimento. Controle da administração: interno, judicial e legislativo. Responsabilidade civil do Estado. Princípios da administração.',800,9),
  ('PRF-10','Direito Constitucional','Poder constituinte, reforma, revisão e emendas. Direitos e deveres fundamentais, garantias e remédios constitucionais. Poder Executivo, forma e sistema de governo. Atribuições do Presidente e competências da União. Defesa do Estado, Forças Armadas e segurança pública (arts. 142 e 144 CF), incluindo atribuições da PRF. Ordem social.',800,10),
  ('PRF-11','Direito Penal','Princípios básicos. Aplicação da lei penal no tempo e no espaço. Tipicidade (dolo, culpa, erro de tipo, consumação, tentativa, crime impossível, punibilidade). Ilicitude: causas de exclusão e excesso punível. Culpabilidade: exclusões, imputabilidade e erro de proibição. Crimes contra a pessoa, o patrimônio, a dignidade sexual, a incolumidade pública, a fé pública e a Administração Pública.',800,11),
  ('PRF-12','Direito Processual Penal','Ação penal: conceito, características, espécies e condições. TCO (Lei 9.099/1995). Prova: conceito, meios, ilicitude, preservação do local de crime e busca e apreensão. Prisões: espécies, mandados e prisão em flagrante. Identificação criminal. Diligências investigatórias (arts. 6º e 13 CPP).',800,12),
  ('PRF-13','Legislação Especial','Leis 5.553/1968 e 12.037/2009 (identificação). ECA (Lei 8.069/90). Crimes hediondos (Lei 8.072/90). Decreto 1.655/95 e art. 47 do Dec. 9.662/2019. Juizados Especiais (Lei 9.099/95). Tortura (Lei 9.455/97). Crimes ambientais (Lei 9.605/98, cap. III e V). Armas de fogo (Lei 10.826/03, cap. IV). Drogas (Lei 11.343/06). Organizações criminosas (Lei 12.850/13). Lei 13.675/2018 (SUSP). Abuso de autoridade (Lei 13.869/19).',800,13),
  ('PRF-14','Direitos Humanos','Direitos humanos na Constituição Federal de 1988. Declaração Universal dos Direitos Humanos. Convenção Americana sobre Direitos Humanos (Decreto 678/1992). Sistema internacional de proteção dos direitos humanos.',400,14)
) AS m(code, title, description, estimated_minutes, position)
ON CONFLICT (plan_id, code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes,
  position = EXCLUDED.position;

-- -------------------------
-- 6. PF — AGENTE E ESCRIVÃO
-- -------------------------
INSERT INTO public.study_plans (code, title, description, category, access_level, is_published)
VALUES (
  'PF-AGENTE-ESCRIVAO',
  'Agente e Escrivão — Polícia Federal (PF)',
  'Concurso PF para os cargos de Agente e Escrivão de Polícia Federal. 10 disciplinas na prova objetiva. Destaque para Estatística (peso alto) e Contabilidade Geral. Escrivão inclui Arquivologia. Legislação Especial inclui Estatuto da Segurança Privada (Lei 14.967/2024).',
  'PF',
  'FREE',
  true
)
ON CONFLICT (code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  is_published = EXCLUDED.is_published,
  updated_at = now();

WITH plan AS (SELECT id FROM public.study_plans WHERE code = 'PF-AGENTE-ESCRIVAO')
INSERT INTO public.missions (plan_id, code, title, description, estimated_minutes, position)
SELECT plan.id, m.code, m.title, m.description, m.estimated_minutes, m.position
FROM plan, (VALUES
  ('PFAE-01','Língua Portuguesa','Compreensão e interpretação de textos de gêneros variados. Tipos e gêneros textuais. Ortografia oficial. Mecanismos de coesão textual (referenciação, conectores, sequenciação). Morfossintaxe: classes de palavras, concordância, regência, crase, colocação pronominal, pontuação. Semântica.',600,1),
  ('PFAE-02','Noções de Direito Administrativo','Organização administrativa: centralização, descentralização, concentração e desconcentração. Administração direta e indireta. Autarquias, fundações, empresas públicas e sociedades de economia mista. Ato administrativo: conceito, elementos, atributos e espécies. Poderes administrativos. Serviços públicos. Licitação. Controle. Responsabilidade civil do Estado. Agentes públicos (Lei 8.112/90).',700,2),
  ('PFAE-03','Noções de Direito Constitucional','Direitos e garantias fundamentais. Poder Executivo e forma de governo. Defesa do Estado e das instituições democráticas. Segurança pública e atribuições da PF (art. 144 CF). Ordem social.',600,3),
  ('PFAE-04','Noções de Direito Penal e Proc. Penal','Direito Penal: princípios básicos. Aplicação da lei penal. Tipicidade (dolo, culpa, erro de tipo, consumação, tentativa, crime impossível). Ilicitude. Culpabilidade. Crimes contra a pessoa, patrimônio, dignidade sexual, fé pública e administração pública. Proc. Penal: ação penal. TCO (Lei 9.099/95). Prova: meios, ilicitude, preservação do local de crime, busca e apreensão. Prisões e flagrante. Identificação criminal. Arts. 6º e 13 CPP.',1000,4),
  ('PFAE-05','Direitos Humanos','Direitos humanos na Constituição Federal de 1988. Sistema internacional de proteção. Convenção sobre Genocídio, Refugiados e Discriminação Racial. Convenção Americana (Pacto de San José). Regras de Mandela.',400,5),
  ('PFAE-06','Legislação Especial','Lei 14.967/2024 (Estatuto da Segurança Privada). Lei 10.357/2001 (controle de produtos químicos). Lei 13.445/2017 (Lei de Migração). Lei 11.343/2006 (Drogas — aspectos penais e processuais). Lei 9.455/1997 (Tortura). Leis de identificação: 5.553/68 e 12.037/09. ECA (Lei 8.069/90). Crimes hediondos (Lei 8.072/90). Organizações criminosas (Lei 12.850/13). Abuso de autoridade (Lei 13.869/19).',700,6),
  ('PFAE-07','Estatística','Estatística descritiva e análise exploratória: gráficos, tabelas, medidas de posição (média, mediana, moda), de dispersão (variância, desvio padrão), assimetria e curtose. Probabilidade (conceitos básicos, probabilidade condicional, independência). Distribuições de probabilidade (Binomial e Normal). Inferência estatística: estimação pontual e intervalar, testes de hipóteses. Regressão linear.',900,7),
  ('PFAE-08','Raciocínio Lógico','Estruturas lógicas. Lógica de argumentação: analogias, inferências, deduções, conclusões. Lógica sentencial (proposicional): proposições simples e compostas, tabelas-verdade, equivalências e implicações, leis de De Morgan. Lógica de predicados.',500,8),
  ('PFAE-09','Informática','Internet e intranet: navegadores, e-mail, buscas, redes sociais, ferramentas colaborativas. Linux e Windows. Acesso remoto, transferência de arquivos, áudio e vídeo. Segurança: antivírus, firewall, phishing. Computação em nuvem. Office (Word, Excel, PowerPoint, Outlook). Redes de computadores: conceitos, protocolos TCP/IP, camadas OSI. Transmissão de dados. Programação e interoperabilidade.',700,9),
  ('PFAE-10','Contabilidade Geral','Conceitos, objetivos e finalidades da contabilidade. Patrimônio e equação fundamental. Atos e fatos administrativos. Contas, débitos, créditos e saldos. Plano de contas. Balanço patrimonial e DRE. Lançamentos contábeis. Depreciação. Estoques.',700,10)
) AS m(code, title, description, estimated_minutes, position)
ON CONFLICT (plan_id, code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes,
  position = EXCLUDED.position;

-- -------------------------
-- 7. PCERJ — OFICIAL DE POLÍCIA CIVIL
--    (baseado no último Inspetor de Polícia)
-- -------------------------
INSERT INTO public.study_plans (code, title, description, category, access_level, is_published)
VALUES (
  'PCERJ-OFICIAL',
  'Oficial de Polícia Civil — PCERJ (Rio de Janeiro)',
  'Concurso PCERJ para Oficial de Polícia Civil (baseado no perfil do último Inspetor de Polícia). Banca FGV. Prova com ênfase em Português, Informática, Direito Constitucional, Direito Administrativo, Direito Penal e Leis Penais Especiais e Proc. Penal. 100 questões: 40 básicos + 60 específicos.',
  'POLICIAL',
  'FREE',
  true
)
ON CONFLICT (code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  is_published = EXCLUDED.is_published,
  updated_at = now();

WITH plan AS (SELECT id FROM public.study_plans WHERE code = 'PCERJ-OFICIAL')
INSERT INTO public.missions (plan_id, code, title, description, estimated_minutes, position)
SELECT plan.id, m.code, m.title, m.description, m.estimated_minutes, m.position
FROM plan, (VALUES
  ('PCERJ-OF-01','Língua Portuguesa','Semântica: sentido e emprego dos vocábulos, campos semânticos, tempos e modos verbais em português. Morfologia: reconhecimento, emprego e sentido das classes gramaticais, processos de formação de palavras. Sintaxe: frase, oração e período; termos essenciais e acessórios; coordenação e subordinação; pontuação; concordância verbal e nominal; regência verbal e nominal; crase; colocação pronominal. Interpretação de texto: leitura e compreensão de textos de diferentes gêneros. Ortografia: grafia das palavras, acentuação gráfica. Redação e comunicação escrita.',700,1),
  ('PCERJ-OF-02','Conhecimentos Básicos de Informática','Conceitos de hardware e software. Sistemas operacionais Windows e Linux. Editores de texto, planilhas eletrônicas e apresentações (MS Office / LibreOffice). Internet: navegadores, correio eletrônico, buscas na web. Redes de computadores: conceitos básicos de LAN, WAN, Wi-Fi, protocolos TCP/IP. Segurança da informação: vírus, malwares, phishing, antivírus, firewall, backup. Armazenamento em nuvem.',400,2),
  ('PCERJ-OF-03','Noções de Direito Constitucional','Fundamentos do Estado Democrático de Direito (princípios fundamentais, objetivos e fundamentos da República). Direitos e garantias fundamentais: direitos individuais e coletivos, remédios constitucionais (habeas corpus, mandado de segurança, habeas data, mandado de injunção, ação popular). Organização dos Poderes. Administração pública: princípios e disposições gerais. Segurança pública (art. 144 CF): polícias federal, civil, militar e guarda municipal. Constituição do Estado do Rio de Janeiro (org. da PCERJ, Capítulo V).',700,3),
  ('PCERJ-OF-04','Direito Administrativo','Conceito, fontes e princípios. Atos administrativos: conceito, requisitos, atributos, classificação e espécies; invalidação; motivação; atos nulos e anuláveis. Poderes da administração: hierárquico, disciplinar, regulamentar e de polícia. Organização da administração pública: centralização e descentralização; administração direta e indireta. Responsabilidade civil do Estado. Agentes públicos: cargos, empregos e funções; investidura e provimento; concurso público; estágio probatório; efetividade e estabilidade; deveres e proibições; responsabilidade administrativa e regime disciplinar. Licitações. Contratos administrativos.',900,4),
  ('PCERJ-OF-05','Direito Penal e Leis Penais Especiais','Teoria Geral do Crime: fato típico, ilicitude e culpabilidade. Classificação das infrações penais. Sujeito ativo e passivo. Dolo e culpa. Iter criminis e concurso de pessoas. Conflito aparente de normas. Concurso de crimes. Penas e extinção da punibilidade. Crimes contra a pessoa (homicídio, lesão corporal, ameaça, sequestro). Crimes contra o patrimônio (furto, roubo, extorsão, receptação, estelionato). Crimes contra a dignidade sexual. Crimes contra a organização do trabalho. Crimes contra a paz pública. Crimes contra a fé pública. Crimes contra a administração pública. Leis especiais: Estatuto do Desarmamento (10.826/03); Tortura (9.455/97); ECA (8.069/90); Drogas (11.343/06); Violência doméstica (11.340/06); Crimes hediondos (8.072/90); Organização criminosa (12.850/13); Abuso de autoridade (13.869/19).',1200,5),
  ('PCERJ-OF-06','Direito Processual Penal','Inquérito policial: conceito, finalidade, procedimento, atribuição, indiciamento, encerramento. Garantias constitucionais no processo penal. Prisões em espécie: flagrante, preventiva e temporária; relaxamento e liberdade provisória; medidas cautelares diversas. Prova: conceito, meios de prova admissíveis, provas ilícitas. Busca e apreensão. Interceptação telefônica (Lei 9.296/96). Habeas corpus. Juizados especiais criminais (Lei 9.099/95). Nulidades processuais. Responsabilidade civil do Estado por atos da atividade policial.',900,6)
) AS m(code, title, description, estimated_minutes, position)
ON CONFLICT (plan_id, code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes,
  position = EXCLUDED.position;

-- -------------------------
-- 8. PRÓXIMOS CONCURSOS PC e PM (card informativo)
-- -------------------------
INSERT INTO public.study_plans (code, title, description, category, access_level, is_published)
VALUES (
  'PROXIMOS-PC-PM-2026',
  'Próximos Concursos PC e PM — 2026/2027',
  'Panorama dos concursos de Polícia Civil e Polícia Militar com editais previstos ou em andamento para 2026-2027. PC: PC-RJ (Oficial e Delegado previstos), PCDF (Delegado — edital em andamento, banca Cebraspe), PC-AP (Agente e Delegado — banca em contratação), PC-PE (previsão 1º sem. 2026). PM: PM-SP (2.000 vagas para Soldado — edital autorizado 2026/2027), PM-MA (1.000 vagas — edital 1º sem. 2026), PM-ES (Idecan contratada, +1.000 vagas), PM-BA (edital em elaboração, 2026), PMMG (previsão final 2026/início 2027, ~2.500 vagas). Use este plano como base pré-edital enquanto o edital oficial não sai.',
  'POLICIAL',
  'FREE',
  true
)
ON CONFLICT (code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  is_published = EXCLUDED.is_published,
  updated_at = now();

WITH plan AS (SELECT id FROM public.study_plans WHERE code = 'PROXIMOS-PC-PM-2026')
INSERT INTO public.missions (plan_id, code, title, description, estimated_minutes, position)
SELECT plan.id, m.code, m.title, m.description, m.estimated_minutes, m.position
FROM plan, (VALUES
  ('PCPM-01','Português — Base Universal PC/PM','Interpretação de textos e compreensão leitora. Morfologia e sintaxe (classes gramaticais, concordância, regência, crase). Ortografia e acentuação. Coesão e coerência textuais. Redação oficial. Semântica e estilística. Cobrado em 100% dos concursos de PC e PM.',600,1),
  ('PCPM-02','Noções de Informática — Base Universal PC','Sistemas operacionais (Windows e Linux). Pacote Office (Word, Excel, PowerPoint). Internet: navegadores, e-mail, buscas. Segurança da informação: vírus, antivírus, firewall, phishing. Computação em nuvem. Redes de computadores. Cobrado na maioria dos cargos de PC.',400,2),
  ('PCPM-03','Direito Constitucional — Base Universal PC/PM','Princípios fundamentais da República. Direitos e garantias fundamentais. Remédios constitucionais. Organização dos Poderes. Administração pública (princípios). Segurança pública (art. 144 CF). Constituição Estadual (organização da PC/PM).',700,3),
  ('PCPM-04','Direito Administrativo — Base PC','Princípios e atos administrativos. Poderes da administração. Organização administrativa. Agentes públicos (regime disciplinar, deveres e proibições). Responsabilidade civil do Estado. Cobrado em concursos de PC.',700,4),
  ('PCPM-05','Direito Penal — Base Universal PC/PM','Teoria Geral do Crime (tipicidade, ilicitude, culpabilidade). Penas e extinção da punibilidade. Crimes em espécie (pessoa, patrimônio, administração pública, fé pública). Leis especiais: drogas, hediondos, violência doméstica, ECA, estatuto do desarmamento.',900,5),
  ('PCPM-06','Direito Processual Penal — Base Universal PC/PM','Inquérito policial. Prisões (flagrante, preventiva, temporária) e medidas cautelares. Prova. Busca e apreensão. Juizados Especiais (Lei 9.099/95). Habeas corpus.',700,6),
  ('PCPM-07','Legislação Extravagante — PC/PM','Drogas (Lei 11.343/06). ECA (Lei 8.069/90). Violência doméstica (Lei 11.340/06). Crimes hediondos (Lei 8.072/90). Organização criminosa (Lei 12.850/13). Abuso de autoridade (Lei 13.869/19). Tortura (Lei 9.455/97). Estatuto do Desarmamento (Lei 10.826/03). Identificação criminal (Lei 12.037/09).',700,7),
  ('PCPM-08','Noções de Primeiros Socorros — Base PM','Avaliação primária e suporte básico de vida (RCP). Hemorragias e curativos. Fraturas e imobilizações. Queimaduras. Desmaios, convulsões e estados de choque. Transporte de vítimas. SAMU e acionamento de emergência. Cobrado em vários concursos de PM.',400,8)
) AS m(code, title, description, estimated_minutes, position)
ON CONFLICT (plan_id, code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes,
  position = EXCLUDED.position;

-- =============================================================
-- FIM DO SEED
-- =============================================================
