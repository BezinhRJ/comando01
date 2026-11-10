const today = () => new Date().toLocaleDateString("pt-BR");
export const protocols: { name: string; content: () => string }[] = [
  { name: "Ficha de Instituto", content: () => "# Instituto\n\n## Conceito\n\n## Requisitos\n\n> [!lei] Base legal\n> \n\n> [!doutrina] Posição doutrinária\n> \n\n## Conexões\n- [[ ]]\n" },
  { name: "Ficha de Julgado", content: () => "# Julgado\n\n**Tribunal:** \n**Número:** \n\n> [!jurisprudencia] Tese firmada\n> \n\n## Fatos\n\n## Fundamentos\n" },
  { name: "Ficha de Súmula", content: () => "# Súmula nº \n\n> [!sumula] Enunciado\n> \n\n## Como cai em prova\n\n> [!atencao] Pegadinha\n> \n" },
  { name: "Questão Errada", content: () => "# Questão errada\n\n**Banca:** \n**Assunto:** \n\n## Enunciado\n\n## Por que errei\n\n> [!atencao] Regra para não errar de novo\n> \n" },
  { name: "Princípio", content: () => "# Princípio\n\n## Enunciado\n\n## Desdobramentos\n\n> [!divergencia] Divergências\n> \n" },
  { name: "Relatório Diário", content: () => `# Relatório diário — ${today()}\n\n## Estudado hoje\n- \n\n## Pontos críticos\n- \n\n## Amanhã\n- \n` },
];
export const calloutStyles: Record<string, { label: string; cls: string }> = {
  sumula: { label: "Súmula", cls: "border-primary bg-primary/5" },
  jurisprudencia: { label: "Jurisprudência", cls: "border-success bg-success/5" },
  atencao: { label: "Atenção", cls: "border-warning bg-warning/5" },
  doutrina: { label: "Doutrina", cls: "border-foreground/40 bg-accent" },
  lei: { label: "Lei", cls: "border-subtle bg-secondary" },
  divergencia: { label: "Divergência", cls: "border-primary/60 bg-secondary" },
};
