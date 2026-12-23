#!/usr/bin/env node
/* Valida as fichas de ameaças (js/data/*-fichas.js): ids repetidos, campos faltando, ND/PV/Defesa ilegíveis
   e valores muito fora do normal para o ND (aviso). Também confere se todo <script>/<link> do index.html existe.
   Uso: node tools/validate-data.mjs      → exit 1 se houver ERRO (avisos não reprovam). */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(raiz, 'js/data');
const erros = [], avisos = [];
/* problemas conhecidos, pendentes de conferência no livro: viram aviso (apague a linha quando corrigir a ficha) */
const CONHECIDOS = { 4108: 'Defesa perdida na conversão (A Libertação de Valkaria, p. 63): conferir no livro' };
/* 1) carregar todas as fichas num sandbox */
const AMF = [];
const ctx = vm.createContext({ AMF, window: {}, console, document: { addEventListener() {} } });
const arqs = fs.readdirSync(dir).filter(f => /-fichas\.js$/.test(f)).sort();
const porArq = {};
for (const a of arqs) {
  const antes = AMF.length;
  try { vm.runInContext(fs.readFileSync(path.join(dir, a), 'utf8'), ctx, { filename: a }); }
  catch (e) { erros.push(`${a}: não executa (${e.message})`); continue; }
  porArq[a] = AMF.slice(antes);
}
const nd = s => { if (/^S\+?$/.test(String(s).trim())) return /\+/.test(s) ? 22 : 21;   /* ND S e S+ (acima de 20) */
  const m = String(s ?? '').match(/^(\d+)\/(\d+)$/); return m ? m[1] / m[2] : parseFloat(String(s).replace(',', '.')); };
const num = s => parseFloat(String(s ?? '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
/* 2) ids e campos */
const vistos = new Map();
for (const [a, L] of Object.entries(porArq)) for (const c of L) {
  const q = `${a} #${c.id} ${c.n}`;
  const erros0 = erros.length;
  if (vistos.has(c.id)) erros.push(`id repetido ${c.id}: ${a} (${c.n}) e ${vistos.get(c.id)}`); else vistos.set(c.id, `${a} (${c.n})`);
  for (const k of ['id', 'n', 'nd', 't', 'pv', 'df']) if (c[k] === undefined || c[k] === '') erros.push(`${q}: campo "${k}" vazio`);
  if (!isFinite(nd(c.nd)) && !/^[–—-]$/.test(String(c.nd).trim())) erros.push(`${q}: ND ilegível ("${c.nd}")`);
  /* "—" / "Especial…" são legítimos (navios, entidades): só avisa */
  if (!(num(c.pv) > 0)) (/^(—|–|-|especial)/i.test(String(c.pv).trim()) ? avisos : erros).push(`${q}: PV não numérico ("${c.pv}")`);
  if (!(num(c.df) > 0)) (/^(—|–|-)$/.test(String(c.df).trim()) ? avisos : erros).push(`${q}: Defesa não numérica ("${c.df}")`);
  if (CONHECIDOS[c.id] && erros.length > erros0) { avisos.push(`${q}: ${CONHECIDOS[c.id]}`); erros.length = erros0; }
  if (c.p !== undefined && !/^\d+$/.test(String(c.p)) && !c.cust) avisos.push(`${q}: página "${c.p}" não numérica`);
}
/* 3) valores fora do padrão por ND (mediana ± fator) */
const porND = {};
for (const L of Object.values(porArq)) for (const c of L) { const k = nd(c.nd); if (isFinite(k) && num(c.pv) > 0) (porND[k] ||= []).push([c, num(c.pv), num(c.df)]); }
const med = v => { const s = [...v].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
for (const [k, L] of Object.entries(porND)) {
  if (L.length < 6) continue;
  const mp = med(L.map(x => x[1])), md = med(L.map(x => x[2]));
  for (const [c, pv, df] of L) {
    if (c.rl === 'Lacaio') continue;            // lacaios têm PV baixo de propósito
    if (pv > mp * 4 || pv < mp / 6) avisos.push(`ND ${k} · ${c.n} (#${c.id}): PV ${pv} destoa (mediana ${mp})`);
    if (Math.abs(df - md) > 12) avisos.push(`ND ${k} · ${c.n} (#${c.id}): Defesa ${df} destoa (mediana ${md})`);
  }
}
/* 4) arquivos citados no index.html */
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
for (const m of html.matchAll(/(?:src|href)="((?:js|css|img)\/[^"?]+)/g)) if (!fs.existsSync(path.join(raiz, m[1]))) erros.push(`index.html cita arquivo inexistente: ${m[1]}`);
console.log(`${vistos.size} fichas em ${arqs.length} arquivos · ${erros.length} erro(s) · ${avisos.length} aviso(s)`);
if (avisos.length) console.log('\nAvisos:\n  ' + avisos.slice(0, 60).join('\n  ') + (avisos.length > 60 ? `\n  … +${avisos.length - 60}` : ''));
if (erros.length) { console.error('\nERROS:\n  ' + erros.join('\n  ')); process.exit(1); }
