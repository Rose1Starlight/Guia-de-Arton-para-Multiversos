#!/usr/bin/env node
/* Gera js/data/efeitos-auto.js: efeitos numéricos (aba ⚙️ Automação) para poderes do catálogo cujo TEXTO diz, sem condição,
   algo como “Você recebe +3 PV”, “+2 em Atletismo e Acrobacia”, “+1 na Defesa”, “+3 m no deslocamento”, “RD 2”.
   É propositalmente CONSERVADOR: frases com condição (quando, se, contra, gastar PM, por rodada…) são ignoradas, e a lista de
   perícias precisa casar por inteiro. Gera também tools/efeitos-revisar.md com a frase de origem de cada efeito, para conferência.
   Uso: node tools/gerar-efeitos.mjs */
import vm from 'node:vm'; import fs from 'node:fs'; import path from 'node:path';
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ctx = vm.createContext({ window: {}, console, document: { addEventListener() {} }, localStorage: { getItem() { return null } } });
for (const f of ['items.js', 'items-jda.js', 'catalogo.js']) vm.runInContext(fs.readFileSync(path.join(raiz, 'js/data', f), 'utf8'), ctx, { filename: f });
const CAT = vm.runInContext('CATALOGO', ctx);
/* perícias (rótulo → chave) lidas de js/fichas/base.js */
const base = fs.readFileSync(path.join(raiz, 'js/fichas/base.js'), 'utf8');
const PER = vm.runInContext(base.match(/const PER=(\[\[.*?\]\]);/s)[1], vm.createContext({}));
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const SK = Object.fromEntries(PER.map(p => [norm(p[1]), p[0]]));
/* uma frase pode juntar vários bônus: “+2 na Defesa e Reflexos”, “+1 PV por nível e +2 em Fortitude”.
   Só vale se TODOS os pedaços forem entendidos. */
function frase(s) {
  const corpo = s.replace(/^Você (?:recebe|ganha|soma) /i, '').replace(/\.$/, '')
    .replace(/,? e (?:pode|imunidade|detecta|percebe|não pode mais|aprende)\b.*$/i, '');
  if (corpo === s) return [];
  const partes = corpo.split(/,? e (?=\+\d)/);
  const out = [];
  for (const p of partes) {
    let m, r = null;
    if ((m = p.match(/^\+(\d+) (?:PM|PV|pontos? de (?:mana|vida)) (?:por|a cada) n[ií]vel(?: de personagem)?$/i))) r = [{ alvo: /PV|vida/i.test(p) ? 'pv' : 'pm', v: m[1] === '1' ? '@nivel' : '@nivel*' + m[1] }];
    else if ((m = p.match(/^\+1 (?:PM|ponto de mana) a cada n[ií]vel [ií]mpar$/i))) r = [{ alvo: 'pm', v: '@nivel-@meio' }];
    else if ((m = p.match(/^\+1 (?:PM|ponto de mana) para cada dois n[ií]veis(?: de personagem)?$/i))) r = [{ alvo: 'pm', v: '@meio' }];
    else if ((m = p.match(/^\+(\d+) na Defesa(?: e (?:em )?(.+))?$/i))) {
      const resto = m[2] ? norm(m[2]) : '';
      if (!resto) r = [{ alvo: 'def', v: +m[1] }];
      else if (resto === 'testes de resistencia') r = [{ alvo: 'def', v: +m[1] }, { alvo: 'res', v: +m[1] }];
      else if (SK[resto]) r = [{ alvo: 'def', v: +m[1] }, { alvo: 'sk:' + SK[resto], v: +m[1] }];
    } else if ((m = p.match(/^\+(\d+) ?m (?:no|em) (?:seu )?deslocamento$/i))) r = [{ alvo: 'desl', v: +m[1] }];
    else if ((m = p.match(/^\+(\d+) em testes de resist[eê]ncia$/i))) r = [{ alvo: 'res', v: +m[1] }];
    else { const a = acha('Você recebe ' + p + '.'); if (a.length) r = a; }
    if (!r || /por nível de (?!personagem)/i.test(p)) return [];
    out.push(...r);
  }
  return out;
}
const COND = /\b(quando|enquanto|se voc[eê]|se o |se a |sempre que|durante|uma vez|gast|pag[ao]|contra|cena|rodada|turno|a[cç][aã]o|rea[cç][aã]o|at[eé] o fim|toda vez|ao (?:fazer|sofrer|usar|atacar|lan[cç]ar|ser)|em ambientes|desde que|apenas|somente|exceto|ou |armadura|escudo|arma[s ]|ataque|dano de|magia[s ]? d[eo]|montaria|parceiro|criatura|aliado|inimigo|dia|noite|luz|escurid|ferido|sangrando|pv ou menos|metade)\b/i;
const N = '(\\d+)', saida = {}, rev = [];
const sentencas = d => String(d || '').replace(/\s+/g, ' ').split(/(?<=[.;!?])\s+/);
function acha(s) {
  const out = []; let m;
  const rec = '(?:voc[eê] (?:recebe|ganha) )?';
  if ((m = s.match(new RegExp('^' + rec + '\\+' + N + ' (?:pontos de vida|PV)(?: adicionais)?\\.?$', 'i')))) out.push({ alvo: 'pv', v: +m[1] });
  if ((m = s.match(new RegExp('^' + rec + '\\+' + N + ' (?:pontos de vida|PV)(?: adicionais)? (?:por|a cada) n[ií]vel(?: de [\\wçãéí ]+)?\\.?$', 'i')))) out.push({ alvo: 'pv', v: '@nivel*' + m[1] });
  if ((m = s.match(new RegExp('^' + rec + '\\+' + N + ' (?:pontos de mana|PM)(?: adicionais)?\\.?$', 'i')))) out.push({ alvo: 'pm', v: +m[1] });
  if ((m = s.match(new RegExp('^' + rec + '\\+' + N + ' (?:pontos de mana|PM)(?: adicionais)? (?:por|a cada) n[ií]vel(?: de [\\wçãéí ]+)?\\.?$', 'i')))) out.push({ alvo: 'pm', v: '@nivel*' + m[1] });
  if ((m = s.match(new RegExp('^' + rec + '\\+' + N + ' (?:na|de) Defesa\\.?$', 'i')))) out.push({ alvo: 'def', v: +m[1] });
  if ((m = s.match(new RegExp('^' + rec + '(?:redu[cç][aã]o de dano|RD) ' + N + '\\.?$', 'i')))) out.push({ alvo: 'rd', v: +m[1] });
  if ((m = s.match(new RegExp('^' + rec + '\\+' + N + ' ?m(?:etros)? (?:no|em) (?:seu )?deslocamento\\.?$', 'i')))) out.push({ alvo: 'desl', v: +m[1] });
  if ((m = s.match(new RegExp('^(?:Seu )?deslocamento (?:aumenta|[eé] aumentado) em ' + N + ' ?m(?:etros)?\\.?$', 'i')))) out.push({ alvo: 'desl', v: +m[1] });
  if ((m = s.match(new RegExp('^' + rec + '\\+' + N + ' (?:em|nos?) (?:testes de )?resist[eê]ncia\\.?$', 'i')))) out.push({ alvo: 'res', v: +m[1] });
  if ((m = s.match(new RegExp('^' + rec + '\\+' + N + ' na CD (?:das|de) (?:suas )?habilidades e magias\\.?$', 'i')))) out.push({ alvo: 'cd', v: +m[1] });
  if ((m = s.match(new RegExp('^' + rec + '\\+' + N + ' (?:em|nos? testes de|nas? per[ií]cias? de) ([^.]+?)\\.?$', 'i')))) {
    const toks = m[2].split(/,\s*|\s+e\s+/).map(norm).filter(Boolean);
    if (toks.length && toks.every(t => SK[t])) toks.forEach(t => out.push({ alvo: 'sk:' + SK[t], v: +m[1] }));
  }
  return out;
}
const DUP = {};
for (const p of CAT.pod) { if (!p.n) continue; (DUP[p.n] ||= []).push(p) }
for (const [nome, L] of Object.entries(DUP)) {
  const por = L.map(p => { const e = []; for (const s of sentencas(p.d)) { if (COND.test(s)) continue; const t = s.trim(); let a = frase(t); if (!a.length && !/por nível de (?!personagem)/i.test(t)) a = acha(t); for (const x of a) e.push({ ...x, s }) } return e });
  const j = por.map(e => JSON.stringify(e.map(({ alvo, v }) => [alvo, v])));
  if (!por[0].length || j.some(x => x !== j[0])) continue;       // sem efeito, ou versões diferentes com o mesmo nome: ignora
  const uniq = []; por[0].forEach(e => { if (!uniq.some(u => u.alvo === e.alvo && u.v === e.v)) uniq.push(e) });
  saida[nome] = uniq.map(({ alvo, v }) => ({ alvo, v }));
  rev.push(`- **${nome}** (${L.map(p => p.f || '').filter(Boolean)[0] || '—'}): ` + uniq.map(e => `\`${e.alvo} ${e.v}\` ← “${e.s.slice(0, 140)}”`).join(' · '));
}
const nomes = Object.keys(saida).sort((a, b) => a.localeCompare(b, 'pt'));
const js = `/* GERADO por tools/gerar-efeitos.mjs — não edite à mão (rode o script de novo). ${nomes.length} poderes com efeito numérico automático.
   Usado por js/efeitos-auto.js: só vale em fichas com “Efeitos automáticos nos poderes” ligado (Ficha → Ajustes). */
window.EFAUTO=${JSON.stringify(Object.fromEntries(nomes.map(n => [n, saida[n]])))};\n`;
fs.writeFileSync(path.join(raiz, 'js/data/efeitos-auto.js'), js);
fs.writeFileSync(path.join(raiz, 'tools/efeitos-revisar.md'), `# Efeitos automáticos gerados (${nomes.length})\n\nConfira cada linha com o livro. Para excluir um poder, apague-o de \`js/data/efeitos-auto.js\` ou acrescente o nome em \`IGNORAR\` no gerador.\n\n` + rev.sort().join('\n') + '\n');
console.log(`${nomes.length} poderes com efeito (de ${Object.keys(DUP).length} nomes). Relatório: tools/efeitos-revisar.md`);
