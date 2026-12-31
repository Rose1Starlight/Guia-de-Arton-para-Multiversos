#!/usr/bin/env node
/* Exporta as tabelas das campanhas para JSON, usando a service_role (só em CI/seu computador, NUNCA no site).
   Uso: SUPABASE_URL=… SUPABASE_SERVICE_KEY=… node tools/backup-supabase.mjs [pasta-de-saida] */
import fs from 'node:fs'; import path from 'node:path';
const U = process.env.SUPABASE_URL, K = process.env.SUPABASE_SERVICE_KEY, out = process.argv[2] || 'backup';
if (!U || !K) { console.log('SUPABASE_URL / SUPABASE_SERVICE_KEY não definidos: backup ignorado.'); process.exit(0); }
const TABELAS = ['profiles', 'campaigns', 'members', 'characters', 'grants', 'rolagens', 'vtt_cenas', 'vtt_tokens', 'vtt_espectador', 'vtt_missoes', 'vtt_vinculos', 'entregas', 'fichas_conta', 'fichas_codigos', 'hl_livros', 'hl_acesso', 'camp_pastas', 'vtt_calendario', 'mapa_locais'];
fs.mkdirSync(out, { recursive: true });
const dia = new Date().toISOString().slice(0, 10);
for (const t of TABELAS) {
  const linhas = []; let de = 0;
  for (;;) {
    const r = await fetch(`${U}/rest/v1/${t}?select=*`, { headers: { apikey: K, Authorization: 'Bearer ' + K, Range: `${de}-${de + 999}`, 'Range-Unit': 'items' } });
    if (r.status === 404) { console.log(`- ${t}: tabela inexistente (pulada)`); break; }
    if (!r.ok) { console.error(`- ${t}: HTTP ${r.status}`); process.exitCode = 1; break; }
    const l = await r.json(); linhas.push(...l); if (l.length < 1000) break; de += 1000;
  }
  if (linhas.length || process.exitCode !== 1) { fs.writeFileSync(path.join(out, `${t}-${dia}.json`), JSON.stringify(linhas)); console.log(`- ${t}: ${linhas.length} linhas`); }
}
