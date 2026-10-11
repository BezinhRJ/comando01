export const simulations = [
  { id: "sim-001", code: "OPS-014", title: "Operação Área Federal", institution: "Polícia Federal", career: "Agente", board: "Cebraspe", questions: 120, minutes: 240, phase: "Pós-edital", free: true, accuracy: 78 },
  { id: "sim-002", code: "OPS-013", title: "Fronteira Integrada", institution: "Polícia Rodoviária Federal", career: "Policial Rodoviário", board: "Cebraspe", questions: 120, minutes: 210, phase: "Pré-edital", free: false, accuracy: 72 },
  { id: "sim-003", code: "OPS-012", title: "Inteligência Civil", institution: "Polícia Civil", career: "Investigador", board: "FGV", questions: 100, minutes: 300, phase: "Pós-edital", free: false, accuracy: 69 },
  { id: "sim-004", code: "OPS-011", title: "Núcleo de Custódia", institution: "Polícia Penal", career: "Agente", board: "IBFC", questions: 80, minutes: 240, phase: "Pré-edital", free: true, accuracy: 81 },
];

export const missions = [
  { code: "MSN-01", subject: "Direito Penal", title: "Teoria do crime", minutes: 45, done: true },
  { code: "MSN-02", subject: "Informática", title: "Segurança da informação", minutes: 35, done: true },
  { code: "MSN-03", subject: "Raciocínio Lógico", title: "Proposições e conectivos", minutes: 50, done: false },
  { code: "MSN-04", subject: "Direito Administrativo", title: "Atos administrativos", minutes: 40, done: false },
  { code: "MSN-05", subject: "Direito Penal", title: "Crimes contra a administração", minutes: 55, done: false },
  { code: "MSN-06", subject: "Informática", title: "Redes e protocolos", minutes: 40, done: false },
];

export const ranking = [
  { position: 1, name: "Marina Costa", score: 943, streak: 18 },
  { position: 2, name: "Rafael Nunes", score: 918, streak: 12 },
  { position: 3, name: "Lucas Ferraz", score: 897, streak: 9 },
  { position: 4, name: "Ana Torres", score: 871, streak: 14 },
  { position: 5, name: "Você", score: 846, streak: 7 },
  { position: 6, name: "Caio Lima", score: 831, streak: 6 },
];

export const medals = [
  { code: "MDL-01", name: "Primeira missão", description: "Conclua a primeira missão do plano.", unlocked: true },
  { code: "MDL-02", name: "Disciplina", description: "Mantenha uma sequência de 7 dias.", unlocked: true },
  { code: "MDL-03", name: "Precisão", description: "Supere 80% em um simulado completo.", unlocked: false },
  { code: "MDL-04", name: "Constância", description: "Conclua 30 missões do plano.", unlocked: false },
  { code: "MDL-05", name: "Elite", description: "Entre no grupo dos 10% melhores.", unlocked: false },
  { code: "MDL-06", name: "Comando", description: "Complete uma trilha de preparação.", unlocked: false },
];