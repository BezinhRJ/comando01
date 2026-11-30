/**
 * Configuração do sistema de avatar do COMANDO 01.
 * Mapeamento de camadas, poses, uniformes e inventário de armas
 * para os sprites no Supabase Storage.
 */

const STORAGE_BASE = `${import.meta.env['VITE_SUPABASE_URL']}/storage/v1/object/public/avatares`;

export const AVATAR_STORAGE_BASE = STORAGE_BASE;

/** URL de um arquivo no bucket avatares */
export function avatarUrl(path: string): string {
  return `${STORAGE_BASE}/${path}`;
}

// ─── Camadas ──────────────────────────────────────────────────────────────────

export type LayerKey = "01-base" | "02-cabeca" | "03-farda" | "04-colete" | "05-calcas" | "06-botas" | "07-armas";

export interface LayerOption {
  id: string;        // e.g. "masculino-claro"
  label: string;     // human label
  url: string;       // full storage URL
}

export interface LayerDef {
  key: LayerKey;
  label: string;
  optional: boolean;
  options: LayerOption[];
}

export const LAYERS: LayerDef[] = [
  {
    key: "01-base",
    label: "Base",
    optional: false,
    options: [
      { id: "masculino-claro",      label: "Masculino — Claro",       url: avatarUrl("camadas/01-base/masculino-claro.png") },
      { id: "masculino-medio",      label: "Masculino — Médio",        url: avatarUrl("camadas/01-base/masculino-medio.png") },
      { id: "masculino-escuro",     label: "Masculino — Escuro",       url: avatarUrl("camadas/01-base/masculino-escuro.png") },
      { id: "masculino-muito-escuro", label: "Masculino — Muito Escuro", url: avatarUrl("camadas/01-base/masculino-muito-escuro.png") },
      { id: "feminino-claro",       label: "Feminino — Claro",         url: avatarUrl("camadas/01-base/feminino-claro.png") },
      { id: "feminino-medio",       label: "Feminino — Médio",         url: avatarUrl("camadas/01-base/feminino-medio.png") },
      { id: "feminino-escuro",      label: "Feminino — Escuro",        url: avatarUrl("camadas/01-base/feminino-escuro.png") },
      { id: "feminino-muito-escuro", label: "Feminino — Muito Escuro", url: avatarUrl("camadas/01-base/feminino-muito-escuro.png") },
    ],
  },
  {
    key: "02-cabeca",
    label: "Cabeça",
    optional: false,
    options: [
      { id: "cabelo-masculino-ondulado",  label: "Cabelo Masculino Ondulado",  url: avatarUrl("camadas/02-cabeca/cabelo-masculino-ondulado.png") },
      { id: "cabelo-masculino-repartido", label: "Cabelo Masculino Repartido", url: avatarUrl("camadas/02-cabeca/cabelo-masculino-repartido.png") },
      { id: "cabelo-feminino-puff",       label: "Cabelo Feminino Puff",       url: avatarUrl("camadas/02-cabeca/cabelo-feminino-puff.png") },
      { id: "cabelo-feminino-rabo-de-cavalo", label: "Cabelo Feminino Rabo de Cavalo", url: avatarUrl("camadas/02-cabeca/cabelo-feminino-rabo-de-cavalo.png") },
      { id: "balaclava",           label: "Balaclava",          url: avatarUrl("camadas/02-cabeca/balaclava.png") },
      { id: "bone-ops",            label: "Boné Ops",           url: avatarUrl("camadas/02-cabeca/bone-ops.png") },
      { id: "capacete-com-oculos", label: "Capacete c/ Óculos", url: avatarUrl("camadas/02-cabeca/capacete-com-oculos.png") },
    ],
  },
  {
    key: "03-farda",
    label: "Farda",
    optional: false,
    options: [
      { id: "farda-base",    label: "Farda Base",     url: avatarUrl("camadas/03-farda/farda-base.png") },
      { id: "multicam-bege", label: "Multicam Bege",  url: avatarUrl("camadas/03-farda/multicam-bege.png") },
      { id: "tatica-oliva",  label: "Tática Oliva",   url: avatarUrl("camadas/03-farda/tatica-oliva.png") },
      { id: "tatica-preta",  label: "Tática Preta",   url: avatarUrl("camadas/03-farda/tatica-preta.png") },
    ],
  },
  {
    key: "04-colete",
    label: "Colete",
    optional: true,
    options: [
      { id: "sem-colete",         label: "Sem Colete",          url: avatarUrl("camadas/04-colete/sem-colete.png") },
      { id: "chest-rig-oliva",    label: "Chest Rig Oliva",     url: avatarUrl("camadas/04-colete/chest-rig-oliva.png") },
      { id: "plate-carrier-preto", label: "Plate Carrier Preto", url: avatarUrl("camadas/04-colete/plate-carrier-preto.png") },
    ],
  },
  {
    key: "05-calcas",
    label: "Calças",
    optional: false,
    options: [
      { id: "cargo-oliva", label: "Cargo Oliva",  url: avatarUrl("camadas/05-calcas/cargo-oliva.png") },
      { id: "cargo-preta", label: "Cargo Preta",  url: avatarUrl("camadas/05-calcas/cargo-preta.png") },
      { id: "multicam",    label: "Multicam",     url: avatarUrl("camadas/05-calcas/multicam.png") },
    ],
  },
  {
    key: "06-botas",
    label: "Botas",
    optional: false,
    options: [
      { id: "bota-marrom", label: "Bota Marrom", url: avatarUrl("camadas/06-botas/bota-marrom.png") },
      { id: "bota-preta",  label: "Bota Preta",  url: avatarUrl("camadas/06-botas/bota-preta.png") },
      { id: "bota-verde",  label: "Bota Verde",  url: avatarUrl("camadas/06-botas/bota-verde.png") },
    ],
  },
  {
    key: "07-armas",
    label: "Arma",
    optional: true,
    options: [
      { id: "pistola-no-coldre",  label: "Pistola no Coldre", url: avatarUrl("camadas/07-armas/pistola-no-coldre.png") },
      { id: "submetralhadora",    label: "Submetralhadora",   url: avatarUrl("camadas/07-armas/submetralhadora.png") },
      { id: "fuzil-estilo-ar",    label: "Fuzil Estilo AR",   url: avatarUrl("camadas/07-armas/fuzil-estilo-ar.png") },
      { id: "rifle-de-precisao",  label: "Rifle de Precisão", url: avatarUrl("camadas/07-armas/rifle-de-precisao.png") },
    ],
  },
];

// ─── Poses da Submetralhadora ──────────────────────────────────────────────────

export type PoseId = "A" | "B" | "C";

export interface PoseDef {
  id: PoseId;
  label: string;
  /** Coluna no spritesheet (0-indexed), célula de 96×192 */
  spritesheetCol: number;
}

export const POSES: PoseDef[] = [
  { id: "A", label: "Combat Ready", spritesheetCol: 0 },
  { id: "B", label: "Low Ready",    spritesheetCol: 1 },
  { id: "C", label: "Raised Alert", spritesheetCol: 2 },
];

export const POSE_SPRITESHEET_URL = avatarUrl("poses/spritesheet-abc.png");
export const POSE_MASK_URL        = avatarUrl("poses/mascara-para-base-e-farda.png");
export const POSE_BASE_URL        = avatarUrl("poses/base-de-apoio-sem-bracos.png");

// ─── Uniformes (presets completos) ────────────────────────────────────────────

export interface UniformPreset {
  id: string;
  label: string;
  abbrev: string;
  url96: string;   // 96×192
  url384: string;  // 384×768 (4x)
}

export const UNIFORMS: UniformPreset[] = [
  {
    id: "prf",
    label: "Policia Rodoviária Federal",
    abbrev: "PRF",
    url96:  avatarUrl("uniformes/prf-96x192.png"),
    url384: avatarUrl("uniformes/prf-384x768.png"),
  },
  {
    id: "pf",
    label: "Polícia Federal",
    abbrev: "PF",
    url96:  avatarUrl("uniformes/pf-96x192.png"),
    url384: avatarUrl("uniformes/pf-384x768.png"),
  },
  {
    id: "policia-civil",
    label: "Polícia Civil",
    abbrev: "PC",
    url96:  avatarUrl("uniformes/policia-civil-96x192.png"),
    url384: avatarUrl("uniformes/policia-civil-384x768.png"),
  },
  {
    id: "civil-descaracterizada",
    label: "Civil Descaracterizada",
    abbrev: "CIV",
    url96:  avatarUrl("uniformes/civil-descaracterizada-96x192.png"),
    url384: avatarUrl("uniformes/civil-descaracterizada-384x768.png"),
  },
];

// ─── Inventário de Armas ───────────────────────────────────────────────────────

export interface WeaponItem {
  id: string;
  label: string;
  url: string;     // native (128×40)
  url4x: string;   // 4x (512×160)
}

export const WEAPONS: WeaponItem[] = [
  { id: "ak-47-padrao",   label: "AK-47 Padrão",  url: avatarUrl("inventario/ak-47-padrao.png"),   url4x: avatarUrl("inventario/ak-47-padrao-4x.png") },
  { id: "ak-47-dourada",  label: "AK-47 Dourada", url: avatarUrl("inventario/ak-47-dourada.png"),  url4x: avatarUrl("inventario/ak-47-dourada-4x.png") },
  { id: "m4a1-preta",     label: "M4A1 Preta",    url: avatarUrl("inventario/m4a1-preta.png"),     url4x: avatarUrl("inventario/m4a1-preta-4x.png") },
  { id: "m4a1-tan",       label: "M4A1 Tan",      url: avatarUrl("inventario/m4a1-tan.png"),       url4x: avatarUrl("inventario/m4a1-tan-4x.png") },
  { id: "m4a1-desert",    label: "M4A1 Desert",   url: avatarUrl("inventario/m4a1-desert.png"),    url4x: avatarUrl("inventario/m4a1-desert-4x.png") },
  { id: "cs5",            label: "CS5",            url: avatarUrl("inventario/cs5.png"),            url4x: avatarUrl("inventario/cs5-4x.png") },
  { id: "l115a3",         label: "L115A3",         url: avatarUrl("inventario/l115a3.png"),         url4x: avatarUrl("inventario/l115a3-4x.png") },
  { id: "psr",            label: "PSR",            url: avatarUrl("inventario/psr.png"),            url4x: avatarUrl("inventario/psr-4x.png") },
  { id: "sv-98",          label: "SV-98",          url: avatarUrl("inventario/sv-98.png"),          url4x: avatarUrl("inventario/sv-98-4x.png") },
  { id: "srr-61",         label: "SRR-61",         url: avatarUrl("inventario/srr-61.png"),         url4x: avatarUrl("inventario/srr-61-4x.png") },
];

// ─── Estado do Avatar ─────────────────────────────────────────────────────────

export interface AvatarState {
  /** null = usar uniforme preset (substitui camadas 03-06) */
  uniformPreset: string | null;
  layers: Record<LayerKey, string | null>;
  /** Pose da submetralhadora: só relevante quando 07-armas = "submetralhadora" */
  pose: PoseId;
}

export const DEFAULT_AVATAR_STATE: AvatarState = {
  uniformPreset: null,
  layers: {
    "01-base": "masculino-claro",
    "02-cabeca": "cabelo-masculino-ondulado",
    "03-farda": "farda-base",
    "04-colete": "sem-colete",
    "05-calcas": "cargo-preta",
    "06-botas": "bota-preta",
    "07-armas": "pistola-no-coldre",
  },
  pose: "A",
};
