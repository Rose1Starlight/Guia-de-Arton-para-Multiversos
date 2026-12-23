#!/usr/bin/env node
/* Converte o texto extraído do PDF de "Jornada Heroica: Guerra Artoniana" em js/data/guerra-texto.js,
   o texto COMPLETO do livro para o Escudo do Mestre (janela ⚔️ no VTT, js/guerra.js).
   Uso:  node tools/gerar-guerra-texto.mjs <Guerra_Artoniana.pdf.txt> [saida.js]
   Saída: const GUETXT=[{id,n,pg,s:[{id,n,pg,b:[blocos]}]}]
   Blocos: ['h3'|'h4',txt] · ['p',txt] · ['li',txt] · ['sb',nome,[linhas]] · ['nd',txt] · ['pg',n]. */
import fs from 'node:fs'; import path from 'node:path';
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [, , src, dst = path.join(raiz, 'js/data/guerra-texto.js')] = process.argv;
if (!src) { console.error('Uso: node tools/gerar-guerra-texto.mjs <Guerra_Artoniana.pdf.txt> [saida.js]'); process.exit(1); }
const L = fs.readFileSync(src, 'utf8').replace(/\r/g, '').split('\n');

/* ---------- estrutura do livro (sumário impresso) ---------- */
const TOPO = [
  [4, 'pref', 'Prefácio'], [6, 'intro', 'Introdução'], [10, 'guia', 'Guia da Campanha'],
  [16, 'arco1', 'Arco 1: Sombras Sob Svalas'], [18, 'a1', 'Aventura 1: Olhos na Escuridão'], [32, 'a2', 'Aventura 2: O Gabinete do Coronel Wortric'],
  [44, 'a3', 'Aventura 3: A Batalha de Karst'], [58, 'a4', 'Aventura 4: O Torneio dos Lordes'], [72, 'a5', 'Aventura 5: Confusão na Grande Valkaria'],
  [90, 'a6', 'Aventura 6: O Retorno da Rainha'], [104, 'a7', 'Aventura 7: O Castelo do Leão'], [120, 'inter', 'Interlúdio: Jornadas Paralelas'],
  [142, 'arco2', 'Arco 2: Agora É Guerra!'], [144, 'a11', 'Aventura 11: A Queda de Shivara'], [158, 'a12', 'Aventura 12: A Batalha de Svalas'],
  [168, 'a13a', 'Aventura 13a: A Batalha de Norm'], [186, 'a13b', 'Aventura 13b: A Batalha de Hippiontar'], [208, 'a13c', 'Aventura 13c: A Batalha de Zakharin'],
  [224, 'a14', 'Aventura 14: Entre o Cetro e a Fogueira'], [246, 'a15', 'Aventura 15: Malditos Nobres!'], [262, 'a16', 'Aventura 16: A Batalha do Iörvaen'],
  [282, 'arco3', 'Arco 3: Em Busca da Rainha-Imperatriz'], [290, 'a17', 'Aventura 17: Ecos do Passado'], [304, 'a18', 'Aventura 18: Fantasma de Aço'],
  [314, 'a19a', 'Aventura 19a: Reino dos Monstros'], [328, 'a19b', 'Aventura 19b: Reino Sombrio'], [338, 'a20', 'Aventura 20: O Cerco de Valkaria'],
  [356, 'apa', 'Apêndice A: Domínios'], [370, 'apb', 'Apêndice B: Batalhas'], [376, 'apc', 'Apêndice C: Criaturas por ND']];
/* subtítulos do sumário (começam numa seção própria) */
const SUBT = [[6, 'Começando'], [7, 'Dicas para Campanhas'], [10, 'O Mundo'], [11, 'Os Deuses'], [14, 'O Elenco'], [15, 'Sinopse da Campanha'],
  [122, 'Nós Somos os Campeões'], [127, 'Viva Svalas Livre!'], [132, 'A Trinca'], [132, 'O Retorno dos Mortos'], [133, 'Piratas de Khubar'], [136, 'O Artefato de Cross'],
  [284, 'Os Anos do Maremoto'], [366, 'Turnos de Domínio'], [368, 'Eventos Aleatórios'], [372, 'Resolução da Batalha'], [375, 'Regras Opcionais']];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const CABS = new Set(['Introdução', 'Guia da Campanha', 'Interlúdio', 'Apêndices', 'Prefácio', 'Arco 1', 'Arco 2', 'Arco 3', 'Sumário',
  ...TOPO.map(t => t[2].replace(/^[^:]*: /, '')), 'A Batalha de Norm', 'A Batalha de Hippiontar', 'A Batalha de Zakharin', 'Torneio dos Lordes', 'Em Busca da Rainha-Imperatriz', 'Agora É Guerra!', 'Sombras Sob Svalas'].map(norm));
const ehCab = t => { const n = norm(t.replace(/\s+\d{1,3}$/, '')); return n && (CABS.has(n) || /^aventura \d+[abc]?$/.test(n)); };

/* ---------- 1) páginas ---------- */
const chunks = []; { let cur = []; for (const l of L) { if (!l.trim()) { if (cur.length) chunks.push(cur); cur = []; } else cur.push(l); } if (cur.length) chunks.push(cur); }
const paginas = []; let buf = [], pgAtual = 3;
const limpaCab = ln => { while (ln.length && (ehCab(ln[0].trim()) || /^\d{1,2}$/.test(ln[0].trim()) && ln.length > 1 && ehCab(ln[1] || ''))) ln.shift(); return ln; };
for (let i = 3; i < chunks.length; i++) {
  const ch = chunks[i].slice();
  if (i === 3) { paginas.push({ pg: 4, ln: ch.slice() }); pgAtual = 4; continue; }          /* prefácio */
  if (ch.length === 1) { const m = /^(.*\S)\s+(\d{1,3})$/.exec(ch[0].trim()); if (m && ehCab(m[1]) && +m[2] > pgAtual) { buf.push([]); paginas.push({ pg: +m[2], ln: [].concat(...buf) }); buf = []; pgAtual = +m[2]; continue; } }
  /* número de página nas últimas 3 linhas */
  let k = -1; for (let j = ch.length - 1; j >= Math.max(0, ch.length - 3); j--) { const t = ch[j].replace(/\x02/g, '').trim(); if (/^\d{1,3}$/.test(t) && +t > pgAtual && +t <= pgAtual + 4) { k = j; break; } }
  if (k >= 0) {
    const pg = +ch[k].replace(/\x02/g, '').trim(); let corpo = ch.slice(0, k);
    if (corpo.length && ehCab(corpo[corpo.length - 1].trim())) corpo.pop();          /* "Guia da Campanha" colado ao número */
    buf.push(limpaCab(corpo)); paginas.push({ pg, ln: [].concat(...buf) }); buf = []; pgAtual = pg;
  } else buf.push(limpaCab(ch));
}
if (buf.length) paginas.push({ pg: pgAtual + 1, ln: [].concat(...buf) });
/* tira banners/rótulos soltos */
for (const P of paginas) P.ln = P.ln.filter(l => !/^PARA PERSONAGENS DE \d+º NÍVEL$/.test(l.trim()) || (P.nivel = l.trim().replace(/^PARA/, 'Para').toLowerCase().replace(/^para personagens/, 'Para personagens'), false));

/* "cena N" + linhas do título (curtas, mesmo com espaço no fim) viram uma linha só */
for (const P of paginas) { const o = []; for (let i = 0; i < P.ln.length; i++) {
    const m = /^cena (\d+[abc]?)\s*$/i.exec(P.ln[i].trim());
    if (!m) { o.push(P.ln[i]); continue; }
    const t = []; let j = i + 1;
    const OKW = /^(a|o|as|os|da|de|do|das|dos|e|em|na|no|nas|nos|para|por|com|que|ao|à|um|uma|ou|sem|sob|até|entre)$/i;
    while (t.length < 3 && j < P.ln.length) { const x = P.ln[j].trim(); if (!x || x.length > 36 || /[.:;,”…)]$/.test(x) || /^cena \d/i.test(x) || /^•/.test(x)) break;
      if (t.length && !(/(^|\s)(do|da|de|dos|das|e|a|o|na|no|em|um|uma|que|ao|à|os|as|para|com)$/i.test(t[t.length - 1]) || /^[a-zà-ú]/.test(x) || x.split(' ').every(w => /^[A-ZÀ-Ú]/.test(w) || OKW.test(w)))) break;
      t.push(x); j++; }
    o.push('cena ' + m[1] + (t.length ? '\u0001' + t.join(' ') : '')); i = j - 1; } P.ln = o; }
/* ---------- 2) unidades ---------- */
const KEY = /^(Iniciativa [+\-–−]\d|Defesa \d|Pontos de Vida \d|Pontos de Mana \d|Deslocamento \d|Corpo a Corpo [A-ZÀ-Ú]|À Distância [A-ZÀ-Ú]|For [–\-−]?\d+, Des|Perícias [A-ZÀ-Ú]|Equipamento [A-ZÀ-Ú]|Tesouro [A-ZÀ-Ú]|Parceiro [A-ZÀ-Ú]|ND \d+(\/\d+)?\s*$)/;
const FIM = /[.!?:;,”…)]$/;
const unidades = []; let cur = null;
const fecha = () => { if (cur) { cur.t = cur.t.replace(/\x02/g, '').replace(/\s+/g, ' ').trim(); if (cur.t) unidades.push(cur); cur = null; } };
let quebra = true;
for (const P of paginas) {
  if (P.nivel) { fecha(); unidades.push({ t: P.nivel, pg: P.pg, n: 1, nivel: true }); quebra = true; }
  let primeira = true;
  for (const ln of P.ln) {
    if (/^\s*\x02?\s*$/.test(ln)) continue;
    const ePrim = primeira; primeira = false;
    const lt = ln.trim();
    const nd = /^ND \d+(\/\d+)?\s*$/.test(lt);
    const tituloSolto = cur && !quebra && /[.!?”]\s*$/.test(cur.ult || '') && !/\s$/.test(ln) && lt.length <= 40 && /^[A-ZÀ-Ú]/.test(lt) && !/[.:;,”…)]$/.test(lt) && lt.split(' ').length <= 6 && (cur.ult || '').trim().length > 20;
    const tituloPg = ePrim && cur && !quebra && !/\s$/.test(ln) && lt.length <= 40 && /^[A-ZÀ-Ú]/.test(lt) && !/[.:;,”…)]$/.test(lt) && lt.split(' ').length <= 5;
    const comeca = quebra || tituloSolto || tituloPg || KEY.test(lt) || /^\s*•/.test(ln) || /^cena \d+[abc]?(\u0001.*)?$/i.test(lt);
    if (cur && !comeca) {
      if (/\x02$/.test(cur.t)) cur.t = cur.t.replace(/\x02$/, '') + ln.trimStart();
      else if (/[A-Za-zÀ-ú]-$/.test(cur.t.trimEnd())) cur.t = cur.t.trimEnd() + (/^\s*-/.test(ln) ? ln.replace(/^\s*-/, '') : ln.trimStart());
      else cur.t += (/\s$/.test(cur.t) ? '' : ' ') + ln.trimStart();
      cur.n++;
    } else { fecha(); cur = { t: ln.trimStart(), pg: P.pg, n: 1 }; }
    cur.ult = ln;
    /* fim de parágrafo: sem espaço no fim E (pontuação final, ou linha curta, ou palavra cortada não) */
    const semEsp = !/\s$/.test(ln);
    if (/\x02$/.test(ln.trimEnd()) || /[A-Za-zÀ-ú]-$/.test(ln.trimEnd())) quebra = false;
    else quebra = semEsp && (FIM.test(lt) || lt.length < 40 || /^•/.test(lt) || nd || KEY.test(lt) && !/\s$/.test(ln) && lt.length < 60 || /^cena \d/i.test(lt));
  }
}
fecha();
/* quebra falsa: unidade começa em minúscula e a anterior não terminou a frase */
{ const o = []; for (const u of unidades) {
    const p = o[o.length - 1];
    if (p && !u.nivel && !p.nivel && /^[a-zà-ú,;)]/.test(u.t) && !KEY.test(u.t) && !KEY.test(p.t) && !FIM.test(p.t) && p.t.length >= 25 && u.pg - p.pg <= 1 && !/^(resumo|cena)\b/i.test(p.t) && !/^cena \d/i.test(u.t)) { p.t += ' ' + u.t; p.n += u.n; }
    else o.push(u);
  } unidades.length = 0; unidades.push(...o); }

/* ---------- 3) blocos ---------- */
const TIPO = /^(Humanoide|Monstro|Construto|Espírito|Morto-vivo|Animal|Criatura|Planta|Dragão|Humano|Lefeu|Inseto|Elfo|Anão)[^.]{0,50}?\s(Minúsculo|Minúscula|Pequeno|Pequena|Médio|Média|Grande|Enorme|Colossal)$/;
const CONECT = /(^|\s)(do|da|de|dos|das|e|a|o|na|no|em|um|uma|que|ao|à|à|os|as|para|com)$/i;
const PEQ = new Set('a o as os da de do das dos e em na no nas nos para por com que sobre ao à às um uma ou sem sob até entre'.split(' '));
const titulo = t => t.split(' ').map((w, i) => /[A-ZÀ-Ú]/.test(w) || (i && PEQ.has(w)) || !/^[a-zà-ú]/.test(w) ? w : w[0].toUpperCase() + w.slice(1)).join(' ');
const ehTitulo = u => !u.nivel && !/^cena \d/i.test(u.t) && u.n <= 2 && u.t.length <= 60 && !FIM.test(u.t) && !/^(•|—)/.test(u.t) && !KEY.test(u.t) && !TIPO.test(u.t);
const topos = []; let topo = null, sub = null, sbAtual = null, ultPg = null;
const novoTopo = pg => { const t = TOPO.filter(x => x[0] <= pg).pop() || TOPO[0]; if (!topo || topo.id !== t[1]) { topo = { id: t[1], n: t[2], pg: t[0], s: [] }; topos.push(topo); sub = null; } };
const novoSub = (n, pg) => { sub = { id: topo.id + '-' + (topo.s.length + 1), n, pg, b: [] }; topo.s.push(sub); sbAtual = null; ultPg = null; };
const bloco = (b, pg) => { if (!sub) novoSub(topo.id === 'apc' ? 'Índice' : 'Abertura', pg); if (pg !== ultPg) { sub.b.push(['pg', pg]); ultPg = pg; } sub.b.push(b); };
const usados = new Set();
const seq = unidades.slice();
const SUBN = SUBT.map(([pg, t]) => [pg, t, norm(t)]);
for (let i = 0; i < seq.length; i++) {
  const u = seq[i]; novoTopo(u.pg); const t = u.t;
  if (u.nivel) { bloco(['p', t.replace(/^p/, 'P')], u.pg); continue; }
  if (topo.id === 'apc') {                                   /* índice de criaturas por ND */
    if (/^APÊNDICE C/i.test(t)) continue;
    if (/^ND \d+$/.test(t)) { bloco(['h4', t], u.pg); continue; }
    bloco(['li', t.replace(/\s*\.{2,}\s*/g, ' — p. ').replace(/\s+(\d{2,3})$/, ' — p. $1').replace(/— p\. — p\./, '— p.')], u.pg); continue;
  }
  /* subtítulo do sumário */
  const sm = SUBN.find(([pg, , n]) => !usados.has(n + pg) && u.pg >= pg - 1 && u.pg <= pg + 2 && (norm(t) === n || (n.startsWith(norm(t)) && norm(t).length > 4 && seq[i + 1] && norm(t + ' ' + seq[i + 1].t) === n)));
  if (sm) { usados.add(sm[2] + sm[0]); if (norm(t) !== sm[2]) i++; novoSub(sm[1], u.pg); continue; }
  /* "cena N" + título */
  const cm = /^cena (\d+[abc]?)(?:\u0001(.*))?$/i.exec(t);
  if (cm) {
    let tt = cm[2] ? [cm[2]] : [], j = i + 1; if (cm[2]) { const nome = `Cena ${cm[1]} — ${titulo(cm[2])}`; novoSub(nome, u.pg); bloco(['h3', nome], u.pg); continue; }
    while (tt.length < 3 && seq[j] && seq[j].pg === u.pg && ehTitulo(seq[j]) && seq[j].t.length < 40 && !/^cena /i.test(seq[j].t) && seq[j].n === 1) { tt.push(seq[j].t); j++; if (!CONECT.test(tt[tt.length - 1]) && !(seq[j] && /^[a-zà-ú]/.test(seq[j].t))) break; }
    i = j - 1;
    const nome = `Cena ${cm[1]}` + (tt.length ? ' — ' + titulo(tt.join(' ')) : '');
    novoSub(nome, u.pg); bloco(['h3', nome], u.pg); continue;
  }
  /* ficha de criatura: nome em minúsculas + linha de tipo */
  if (seq[i + 1] && TIPO.test(seq[i + 1].t.trim()) && u.n <= 2 && t.length <= 60 && !FIM.test(t)) {
    sbAtual = { linhas: [seq[i + 1].t.trim()], viuFor: false }; bloco(['sb', titulo(t), sbAtual.linhas], u.pg); i++; continue;
  }
  if (sbAtual) {
    const ul = sbAtual.linhas[sbAtual.linhas.length - 1];
    if (/,$/.test(ul) && !KEY.test(t) && !TIPO.test(t)) { sbAtual.linhas[sbAtual.linhas.length - 1] = ul + ' ' + t; continue; }   /* linha da ficha quebrada */
    if (/^ND \d+(\/\d+)?$/.test(t)) { bloco(['nd', t], u.pg); sbAtual = null; continue; }
    if (KEY.test(t)) { sbAtual.linhas.push(t); if (/^For /.test(t)) sbAtual.viuFor = true; continue; }
    if (!sbAtual.viuFor && !ehTitulo(u)) { sbAtual.linhas.push(t); continue; }
    sbAtual = null;
  }
  if (/^ND \d+(\/\d+)?$/.test(t)) { bloco(['nd', t], u.pg); continue; }
  if (KEY.test(t)) { const ult = sub && sub.b[sub.b.length - 1]; if (ult && ult[0] === 'sb') ult[2].push(t); else bloco(['sb', null, [t]], u.pg); continue; }
  if (/^•/.test(t)) { bloco(['li', t.replace(/^•\s*/, '')], u.pg); continue; }
  if (/^(Aventura \d+[abc]?|Arco \d)$/i.test(t) && u.n === 1) continue;                  /* rótulo de capa */
  if (/^resumo$/i.test(t) && seq[i + 1] && /^da aventura$/i.test(seq[i + 1].t)) { bloco(['h4', 'Resumo da Aventura'], u.pg); i++; continue; }
  if (ehTitulo(u)) {
    let tt = t, j = i; const ehT = x => ehTitulo(x) && !/^cena \d/i.test(x.t);
    while (CONECT.test(tt) && seq[j + 1] && ehT(seq[j + 1]) && seq[j + 1].pg === u.pg && tt.length < 50) { tt += ' ' + seq[j + 1].t; j++; }
    while (seq[j + 1] && ehT(seq[j + 1]) && seq[j + 1].pg === u.pg && /^[a-zà-ú]/.test(seq[j + 1].t) && tt.length < 50) { tt += ' ' + seq[j + 1].t; j++; }
    i = j; bloco(['h4', titulo(tt)], u.pg); continue;
  }
  bloco(['p', t], u.pg);
}
/* fichas picotadas pela extração (colunas): junta os trechos sem nome à ficha anterior da mesma seção */
for (const T of topos) for (const S of T.s) { let ult = null, dist = 99; const o = [];
  for (const b of S.b) {
    if (b[0] === 'h3') { ult = null; }
    if (b[0] === 'sb') { if (!b[1] && ult && dist <= 9) { ult[2].push(...b[2]); dist = 0; continue; } ult = b; dist = 0; }
    else if (b[0] !== 'pg') dist++;
    o.push(b);
  } S.b = o; }
/* ---------- 4) saída ---------- */
let nb = 0, np = 0, ns = 0; for (const T of topos) for (const S of T.s) { nb += S.b.length; for (const b of S.b) { if (b[0] === 'p') np++; if (b[0] === 'sb') ns++; } }
const nusados = SUBT.filter(([pg, t]) => !usados.has(norm(t) + pg)); if (nusados.length) console.error('aviso: subtítulos não achados:', nusados.map(x => x[1]).join(', '));
const js = `/* =====================================================================
   ⚔️ GUERRA ARTONIANA — TEXTO COMPLETO do livro (Jornada Heroica, Tormenta20), para o Escudo do Mestre (js/guerra.js).
   Gerado por tools/gerar-guerra-texto.mjs a partir do texto extraído do PDF: NÃO edite à mão.
   Carregado sob demanda (guCarregaTexto em js/guerra.js), só quando o mestre abre um grupo ou busca.
   Blocos: ['h3'|'h4',título] · ['p',texto] · ['li',texto] · ['sb',nome,[linhas da ficha]] · ['nd','ND n'] · ['pg',página impressa].
   O texto vem da extração automática do PDF: em páginas de duas colunas a ordem dos trechos pode sair trocada;
   confira detalhes com o livro. As fichas de criatura também estão prontas (e certas) na aba 🐉 Ameaças.
   ===================================================================== */
const GUETXT=${JSON.stringify(topos)};
`;
fs.writeFileSync(dst, js);
console.error(`${topos.length} blocos grandes, ${topos.reduce((a, t) => a + t.s.length, 0)} seções, ${nb} blocos (${np} parágrafos, ${ns} fichas), páginas ${paginas.length} → ${path.relative(raiz, dst)} (${(js.length / 1024) | 0} KB)`);
