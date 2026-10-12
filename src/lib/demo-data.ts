// Demonstration fixtures. Replace with real queries as each module gets live data.
export type SimStatus = "available" | "done";
export type Simulation = {
  id: string; code: string; title: string; institution: string; short: "PF" | "PRF" | "PC" | "PP";
  career: string; board: string; questions: number; minutes: number; phase: "Pré-edital" | "Pós-edital";
  free: boolean; accuracy: number; status: SimStatus; position?: number; image: "range" | "highway" | "command" | "corridor";
};

export const simulations: Simulation[] = [
  { id: "OPS-014", code: "OPS-014", title: "Operação Área Federal", institution: "Polícia Federal", short: "PF", career: "Agente", board: "Cebraspe", questions: 120, minutes: 210, phase: "Pós-edital", free: true, accuracy: 78, status: "done", position: 217, image: "command" },
  { id: "OPS-013", code: "OPS-013", title: "Fronteira Integrada", institution: "Polícia Rodoviária Federal", short: "PRF", career: "Policial Rodoviário", board: "Cebraspe", questions: 120, minutes: 210, phase: "Pré-edital", free: false, accuracy: 72, status: "available", image: "highway" },
  { id: "OPS-012", code: "OPS-012", title: "Inteligência Civil", institution: "Polícia Civil", short: "PC", career: "Investigador", board: "FGV", questions: 100, minutes: 300, phase: "Pós-edital", free: false, accuracy: 69, status: "available", image: "range" },
  { id: "OPS-011", code: "OPS-011", title: "Núcleo de Custódia", institution: "Polícia Penal", short: "PP", career: "Agente", board: "IBFC", questions: 80, minutes: 240, phase: "Pré-edital", free: true, accuracy: 81, status: "done", position: 94, image: "corridor" },
  { id: "OPS-010", code: "OPS-010", title: "Perícia Federal", institution: "Polícia Federal", short: "PF", career: "Escrivão", board: "Cebraspe", questions: 120, minutes: 210, phase: "Pré-edital", free: false, accuracy: 0, status: "available", image: "range" },
  { id: "OPS-009", code: "OPS-009", title: "Patrulha Nacional", institution: "Polícia Rodoviária Federal", short: "PRF", career: "Policial Rodoviário", board: "Cebraspe", questions: 120, minutes: 210, phase: "Pós-edital", free: false, accuracy: 0, status: "available", image: "highway" },
];

export const missions = [
  { code: "MSN-01", subject: "Direito Penal", title: "Teoria do crime", minutes: 45, done: true },
  { code: "MSN-02", subject: "Informática", title: "Segurança da informação", minutes: 35, done: true },
  { code: "MSN-03", subject: "Raciocínio Lógico", title: "Proposições e conectivos", minutes: 50, done: false },
  { code: "MSN-04", subject: "Direito Administrativo", title: "Atos administrativos", minutes: 40, done: false },
  { code: "MSN-05", subject: "Direito Penal", title: "Crimes contra a administração", minutes: 55, done: false },
  { code: "MSN-06", subject: "Informática", title: "Redes e protocolos", minutes: 40, done: false },
];

export const baseMetrics = [
  { label: "Aproveitamento", value: "71%" },
  { label: "Missões concluídas", value: "32" },
  { label: "Sequência", value: "8 dias" },
  { label: "Questões", value: "4.218" },
  { label: "Ranking", value: "#126" },
  { label: "Medalha atual", value: "Bravura" },
];

export type IntelLevel = "CRÍTICO" | "ATENÇÃO" | "ESTÁVEL" | "BOM";
export const intel: { subject: string; value: number; level: IntelLevel }[] = [
  { subject: "Informática", value: 43, level: "CRÍTICO" },
  { subject: "RLM", value: 51, level: "ATENÇÃO" },
  { subject: "Administrativo", value: 58, level: "ESTÁVEL" },
  { subject: "Penal", value: 76, level: "BOM" },
];
export const evolution = [58, 61, 60, 64, 63, 67, 69, 71];

export const recentOps = [
  { code: "OPS-014", title: "Polícia Federal · Agente", date: "09 OUT", accuracy: 78, position: 217 },
  { code: "OPS-011", title: "Polícia Penal · Agente", date: "04 OUT", accuracy: 81, position: 94 },
  { code: "OPS-008", title: "PRF · Policial Rodoviário", date: "28 SET", accuracy: 66, position: 402 },
  { code: "OPS-006", title: "Polícia Civil · Investigador", date: "21 SET", accuracy: 63, position: 511 },
];

export const ranking = [
  { position: 1, name: "Marina Costa", accuracy: 89, ops: 42, score: 9430, medal: "Honra de Comando" },
  { position: 2, name: "Rafael Nunes", accuracy: 87, ops: 39, score: 9180, medal: "Bravura Distinta" },
  { position: 3, name: "Lucas Ferraz", accuracy: 85, ops: 37, score: 8970, medal: "Bravura Distinta" },
  { position: 4, name: "Ana Torres", accuracy: 83, ops: 35, score: 8710, medal: "Bravura" },
  { position: 5, name: "Caio Lima", accuracy: 80, ops: 33, score: 8310, medal: "Bravura" },
  { position: 6, name: "Você", accuracy: 71, ops: 32, score: 8120, medal: "Bravura", me: true },
  { position: 7, name: "Bruna Reis", accuracy: 70, ops: 30, score: 7980, medal: "Precisão" },
  { position: 8, name: "Diego Alves", accuracy: 68, ops: 28, score: 7740, medal: "Constância" },
];

export const group = { name: "Grupo Alfa RJ", code: "GRP-ALFA-RJ", members: 24, myPosition: 6, avgAccuracy: 74, ops: 318 };

export const medals = [
  { code: "HON-01", name: "Disciplina", description: "Mantenha 7 dias seguidos de estudo.", unlocked: true, shape: "shield", insignia: "shield" },
  { code: "HON-02", name: "Constância", description: "Conclua 30 missões do plano.", unlocked: true, shape: "hex", insignia: "chevrons" },
  { code: "HON-03", name: "Precisão", description: "Supere 80% em uma operação completa.", unlocked: true, shape: "diamond", insignia: "crosshair" },
  { code: "HON-04", name: "Resistência", description: "Complete 5 operações de 3h ou mais.", unlocked: false, shape: "plate", insignia: "laurel" },
  { code: "HON-05", name: "Bravura", description: "Resolva 4.000 questões.", unlocked: true, shape: "shield", insignia: "star" },
  { code: "HON-06", name: "Bravura Distinta", description: "Entre nos 5% melhores de uma operação.", unlocked: false, shape: "hex", insignia: "eagle" },
  { code: "HON-07", name: "Honra de Comando", description: "Conclua um Plano de Missão completo.", unlocked: false, shape: "diamond", insignia: "crown" },
] as const;
