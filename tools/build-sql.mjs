#!/usr/bin/env node
/* Junta os .sql obrigatórios, na ordem certa, em supabase/00-tudo.sql — um único arquivo para colar no SQL Editor
   (todos são idempotentes: pode rodar de novo a cada atualização). Fora do pacote, por precisarem de passos extras:
   jukebox.sql (Storage) e jukebox-limpeza.sql (pg_cron + Vault). Veja supabase/COMO-CONFIGURAR.md.
   Uso: node tools/build-sql.mjs [--check]   (--check falha se 00-tudo.sql estiver desatualizado) */
import fs from 'node:fs'; import path from 'node:path';
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), dir = path.join(raiz, 'supabase');
const ORDEM = ['schema', 'mesa-rolagens', 'vtt', 'vtt-espectador', 'vtt-aliados', 'vinculos', 'entregas', 'missoes', 'mapa-locais', 'calendario', 'scriptorium', 'fichas-conta', 'ficha-codigo', 'camp-pastas', 'papeis', 'regras-campanha'];
const todos = fs.readdirSync(dir).filter(f => f.endsWith('.sql') && f !== '00-tudo.sql').map(f => f.replace(/\.sql$/, ''));
const fora = todos.filter(f => !ORDEM.includes(f) && !/^jukebox/.test(f));
if (fora.length) { console.error('SQL novo fora da lista em tools/build-sql.mjs (ORDEM): ' + fora.join(', ')); process.exit(2); }
const cab = `-- =====================================================================
-- GUIA DE ARTON — TUDO DE UMA VEZ (gerado por tools/build-sql.mjs — não edite à mão)
-- Cole no SQL Editor do Supabase e clique em RUN. Pode repetir sem problema.
-- Inclui: ${ORDEM.join(', ')}.
-- Não inclui (opcionais): jukebox.sql, jukebox-limpeza.sql.
-- =====================================================================\n\n`;
const out = cab + ORDEM.map(n => `-- >>>>>>>>>> ${n}.sql <<<<<<<<<<\n` + fs.readFileSync(path.join(dir, n + '.sql'), 'utf8').trim() + '\n').join('\n');
const alvo = path.join(dir, '00-tudo.sql');
if (process.argv.includes('--check')) { if (!fs.existsSync(alvo) || fs.readFileSync(alvo, 'utf8') !== out) { console.error('00-tudo.sql desatualizado. Rode: node tools/build-sql.mjs'); process.exit(1) } console.log('00-tudo.sql em dia.'); }
else { fs.writeFileSync(alvo, out); console.log(`Gerado supabase/00-tudo.sql (${(out.length / 1024).toFixed(0)} KB, ${ORDEM.length} arquivos).`); }
