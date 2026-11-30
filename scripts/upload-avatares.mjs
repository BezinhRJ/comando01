/**
 * Comando01 — Upload de sprites para Supabase Storage
 *
 * COMO USAR:
 *   1. Extraia o zip dos avatares em qualquer pasta
 *   2. node scripts/upload-avatares.mjs <caminho-do-zip-extraido>
 *
 * Exemplo:
 *   node scripts/upload-avatares.mjs ./tmp/completo
 *
 * Requisitos:
 *   - Node 18+
 *   - npm install @supabase/supabase-js (já está no package.json do projeto)
 *
 * O script cria o bucket "avatares" (público) se não existir, e faz
 * upload de todos os .png e .json organizados assim:
 *
 *   avatares/camadas/01-base/masculino-claro.png
 *   avatares/camadas/02-cabeca/balaclava.png
 *   avatares/camadas/03-farda/farda-base.png
 *   avatares/camadas/04-colete/chest-rig-oliva.png
 *   avatares/camadas/05-calcas/cargo-oliva.png
 *   avatares/camadas/06-botas/bota-preta.png
 *   avatares/camadas/07-armas/submetralhadora.png
 *   avatares/camadas/camadas.json
 *   avatares/poses/spritesheet-abc.png
 *   avatares/poses/mascara-para-base-e-farda.png
 *   avatares/poses/base-de-apoio-sem-bracos.png
 *   avatares/poses/pose-a-combat-ready.png
 *   avatares/poses/pose-b-low-ready.png
 *   avatares/poses/pose-c-raised-alert.png
 *   avatares/uniformes/prf-96x192.png
 *   avatares/uniformes/prf-384x768.png
 *   avatares/uniformes/pf-96x192.png  ...etc
 *   avatares/inventario/ak-47-padrao.png  ...etc
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync, readdirSync, statSync } from 'fs';
import { join, relative } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { createRequire } from 'module';

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// Load env from .env file in project root
function loadEnv() {
  try {
    const envPath = join(__dirname, '..', '.env');
    const raw = readFileSync(envPath, 'utf8');
    const vars = {};
    for (const line of raw.split('\n')) {
      const m = line.match(/^([A-Z_]+)="?([^"]*)"?$/);
      if (m) vars[m[1]] = m[2];
    }
    return vars;
  } catch {
    return {};
  }
}

const env = loadEnv();
const SUPABASE_URL = env.VITE_SUPABASE_URL || env.SUPABASE_URL || 'https://tfqkbslrknwsryuzeacl.supabase.co';
const SUPABASE_KEY = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY;
const BUCKET = 'avatares';

const BASE_DIR = process.argv[2] ? join(process.cwd(), process.argv[2]) : null;

if (!BASE_DIR) {
  console.error('❌  Informe o caminho do zip extraído como argumento.');
  console.error('    Exemplo: node scripts/upload-avatares.mjs ./tmp/completo');
  process.exit(1);
}

if (!SUPABASE_KEY) {
  console.error('❌  SUPABASE_KEY não encontrada no .env');
  process.exit(1);
}

// Pasta local → prefixo no bucket
const FOLDER_MAP = {
  'Avatares': 'camadas',
  'Poses': 'poses',
  'Uniformes-e-rifles/uniformes': 'uniformes',
  'Uniformes-e-rifles/inventario': 'inventario',
};

function walk(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...walk(full));
    } else if (/\.(png|json)$/.test(full)) {
      results.push(full);
    }
  }
  return results;
}

function storagePath(localFull) {
  const rel = relative(BASE_DIR, localFull);
  for (const [folder, prefix] of Object.entries(FOLDER_MAP)) {
    if (rel.startsWith(folder + '/') || rel === folder) {
      const sub = rel.slice(folder.length + 1);
      return `${prefix}/${sub}`;
    }
  }
  return rel.toLowerCase().replace(/ /g, '-');
}

async function ensureBucket(supabase) {
  const { data: buckets, error } = await supabase.storage.listBuckets();
  if (error) {
    console.error('❌  listBuckets:', error.message);
    return false;
  }
  if (!buckets.some(b => b.name === BUCKET)) {
    const { error: ce } = await supabase.storage.createBucket(BUCKET, { public: true });
    if (ce) {
      console.error('❌  createBucket:', ce.message);
      return false;
    }
    console.log(`✓  Bucket "${BUCKET}" criado (público)`);
  } else {
    console.log(`✓  Bucket "${BUCKET}" já existe`);
  }
  return true;
}

async function main() {
  console.log('═══════════════════════════════════════');
  console.log('  Comando01 — Upload de Sprites        ');
  console.log('═══════════════════════════════════════');
  console.log(`  URL:    ${SUPABASE_URL}`);
  console.log(`  Bucket: ${BUCKET}`);
  console.log(`  Fonte:  ${BASE_DIR}`);
  console.log('───────────────────────────────────────\n');

  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

  const ok = await ensureBucket(supabase);
  if (!ok) process.exit(1);

  // Collect files, skip Previas/
  const files = walk(BASE_DIR).filter(f => !f.includes('/Previas/') && !f.includes('\\Previas\\'));
  console.log(`\nFazendo upload de ${files.length} arquivos...\n`);

  let success = 0, fail = 0;
  for (const f of files) {
    const path = storagePath(f);
    const bytes = readFileSync(f);
    const contentType = f.endsWith('.json') ? 'application/json' : 'image/png';

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, bytes, { contentType, upsert: true });

    if (error) {
      console.error(`  ✗  ${path}  →  ${error.message}`);
      fail++;
    } else {
      console.log(`  ✓  ${path}`);
      success++;
    }
  }

  console.log('\n───────────────────────────────────────');
  console.log(`  ✓ ${success} enviados   ✗ ${fail} falhas`);
  console.log('───────────────────────────────────────');

  if (success > 0) {
    console.log(`\nURL pública base:`);
    console.log(`  ${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`);
    console.log(`\nExemplo de camada:`);
    console.log(`  ${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/camadas/01-base/masculino-claro.png`);
  }
}

main().catch(e => { console.error(e); process.exit(1); });
