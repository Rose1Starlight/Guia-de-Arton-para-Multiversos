#!/usr/bin/env node
/* Converte o texto extraído do PDF de "Jornada Heroica: A Libertação de Valkaria" em js/data/valkaria-texto.js,
   o texto COMPLETO do livro para o Escudo do Mestre (janela 🗿 LdV no VTT, js/valkaria.js).
   Uso:  node tools/gerar-valkaria-texto.mjs <Libertacao_de_Valkaria.pdf.txt> [saida.js]
   Entrada: texto do PDF com as páginas separadas por \f (é o que `pdftotext arquivo.pdf saida.txt` produz, sem -layout).
            As páginas 4–6 (conto "A Maior Ambição") saem embaralhadas nesse modo: use `pdftotext -raw` nelas e
            separe as palavras coladas antes de gerar.
   Saída: const LDVTXT=[{id,n,pg,s:[{id,n,pg,b:[blocos]}]}]
   Blocos: ['h3'|'h4',txt] · ['p',txt] · ['li',txt] · ['sb',nome,[linhas]] · ['nd',txt] · ['pg',n]. */
import fs from 'node:fs'; import path from 'node:path';
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [, , src, dst = path.join(raiz, 'js/data/valkaria-texto.js')] = process.argv;
if (!src) { console.error('Uso: node tools/gerar-valkaria-texto.mjs <Libertacao_de_Valkaria.pdf.txt> [saida.js]'); process.exit(1); }
const PAGS = fs.readFileSync(src, 'utf8').replace(/\r/g, '').split('\f');

/* ---------- estrutura do livro (sumário impresso) ---------- */
const TOPO = [
  [4, 'pref', 'Prefácios'], [6, 'amb', 'A Maior Ambição'], [10, 'intro', 'Introdução'],
  [24, 'cand', 'Candeh’ssa, Refúgio dos Heróis'], [48, 'lab', 'O Labirinto de Valkaria'],
  [53, 'dAllihanna', 'Desafio de Allihanna'], [58, 'dRagnar', 'Desafio de Ragnar'], [65, 'dGlorienn', 'Desafio de Glórienn'],
  [71, 'dLena', 'Desafio de Lena'], [76, 'dHyninn', 'Desafio de Hyninn'], [83, 'dMarah', 'Desafio de Marah'],
  [89, 'dTenebra', 'Desafio de Tenebra'], [94, 'dAzgher', 'Desafio de Azgher'], [100, 'dTauron', 'Desafio de Tauron'],
  [106, 'dTanna', 'Desafio de Tanna-Toh'], [112, 'dLinWu', 'Desafio de Lin-Wu'], [119, 'dWynna', 'Desafio de Wynna'],
  [128, 'dOceano', 'Desafio de Oceano'], [134, 'dThyatis', 'Desafio de Thyatis'], [140, 'dSszzaas', 'Desafio de Sszzaas'],
  [145, 'dKeenn', 'Desafio de Keenn'], [152, 'dMegalokk', 'Desafio de Megalokk'], [158, 'dNimb', 'Desafio de Nimb'],
  [164, 'dKhalmyr', 'Desafio de Khalmyr'], [171, 'dValkaria', 'Desafio de Valkaria'],
  [180, 'rec', 'Recompensas'], [184, 'nov', 'Novas Opções para Personagens'], [192, 'ap', 'Apêndice: Criaturas por ND']];
const SUBT = [[10, 'Começando'], [11, 'Os Antigos Deuses'], [12, 'Glórienn'], [12, 'Keenn'], [13, 'Ragnar'], [13, 'Tauron'],
  [14, 'A Cidade Sob a Deusa'], [18, 'A Busca por Hennd Kalamar'], [25, 'Clima e Terreno'], [26, 'População'], [28, 'Estabelecimentos'],
  [35, 'NPCs de Interesse'], [46, 'A Antecâmara do Desafio'], [181, 'Valkaria Livre!'], [184, 'Andarilho do Horizonte', 'Distinção: Andarilho do Horizonte'],
  [186, 'Cavaleiro Libertador', 'Distinção: Cavaleiro Libertador'], [188, 'Escolhido dos Deuses', 'Origem: Escolhido dos Deuses']];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const PEQ = new Set('a o as os da de do das dos e em na no nas nos para por com que sobre ao à às um uma ou sem sob até entre'.split(' '));
const titulo = t => t.split(' ').map((w, i) => /[A-ZÀ-Ú]/.test(w) || (i && PEQ.has(w)) || !/^[a-zà-ú]/.test(w) ? w : w[0].toUpperCase() + w.slice(1)).join(' ');

/* ---------- 1) linhas limpas, com página impressa ---------- */
const MARCA = /^kelvin stteferson\b/i;
const linhas = []; let prev = 3;
PAGS.forEach((txt, i) => {
  const ln = txt.split('\n').map(l => l.replace(/\s+$/, ''));
  while (ln.length && !ln[ln.length - 1].trim()) ln.pop();
  /* página impressa: número sozinho numa linha, logo acima do atual (+1…+4); senão, a seguinte */
  let pg = null;
  for (let j = ln.length - 1; j >= 0; j--) { const t = ln[j].trim(); if (/^\d{1,3}$/.test(t) && +t > prev && +t <= prev + 4) { pg = +t; ln[j] = ''; break; } }
  if (pg == null) pg = prev + 1;
  prev = pg;
  if (i === 0) return;                                          /* sumário */
  let primeira = true;
  for (const l of ln) if (!MARCA.test(l.trim())) { linhas.push({ t: l.trim(), pg, ini: primeira && !!l.trim() }); if (l.trim()) primeira = false; }
});
/* primeira linha da página que fica sozinha (próxima linha em branco): é título, não continuação */
for (let i = 0; i < linhas.length - 1; i++) if (linhas[i].ini && linhas[i].t.length <= 48 && !linhas[i + 1].t) linhas[i].tit = true; else if (linhas[i].ini) linhas[i].tit = false;
/* cabeçalho de desafio: "DESAFIO DE" / nome / "PARA PERSONAGENS DE n NÍVEL" */
const nivelPorPg = {};
for (let i = 0; i < linhas.length; i++) {
  const t = linhas[i].t;
  if (/^DESAFIO DE$/i.test(t)) {
    let j = i + 1, k = 0;
    while (k < 5 && j < linhas.length && k < 4) { const u = linhas[j].t; if (!u) { j++; k++; continue; } if (/^PA\s*R\s*A\s+PER/i.test(u)) { const m = /(\d+)\s*[ºo°]/.exec(u.replace(/\s+/g, '')); if (m) nivelPorPg[linhas[j].pg] = m[1] + 'º nível'; linhas[j].t = ''; break; } linhas[j].t = ''; j++; k++; }
    linhas[i].t = '';
  }
}
/* linhas de cabeçalho corrido que sobram */
const CORRIDO = new Set(['20 desafios', 'npcs & criaturas'].map(norm).filter(x => x === '20 desafios'));
for (const L of linhas) if (CORRIDO.has(norm(L.t))) L.t = '';

/* ---------- 2) fichas de criatura ---------- */
const TIPO = /^(Humanoide|Monstro|Construto|Espírito|Morto-vivo|Animal|Criatura|Planta|Dragão|Humano|Lefeu|Inseto|Elfo|Anão|Goblinoide|Gigante|Fada|Celestial|Demônio)[^.]{0,60}?\s(Minúsculo|Minúscula|Pequeno|Pequena|Médio|Média|Grande|Enorme|Colossal)\s*$/;
const KEY = /^(Iniciativa [+\-–−]?\d|Defesa \d|Pontos de Vida \d|Pontos de Mana \d|Deslocamento \d|Corpo a Corpo [A-ZÀ-Ú]|À Distância [A-ZÀ-Ú]|For [–\-−]?\d+, Des|Perícias [A-ZÀ-Ú]|Equipamento [A-ZÀ-Ú]|Tesouro [A-ZÀ-Ú]|Parceiro [A-ZÀ-Ú]|Magias [A-ZÀ-Ú])/;
const ND = /^ND\s*(\d+(\/\d+)?)\s*$/;
const FIM = /[.!?:;”…)]$/;
const itens = [];                         /* sequência de {tipo:'l',t,pg} e {tipo:'sb',nome,nd,l,pg} */
for (let i = 0; i < linhas.length; i++) {
  const L = linhas[i];
  if (TIPO.test(L.t)) {
    /* volta: ND e nome */
    let j = i - 1; while (j >= 0 && !linhas[j].t) j--;
    let nd = null, nome = null, ini = j + 1;
    if (j >= 0 && ND.test(linhas[j].t)) { nd = ND.exec(linhas[j].t)[1]; let k = j - 1; while (k >= 0 && !linhas[k].t) k--; if (k >= 0) { nome = linhas[k].t; ini = k; if (k > 0 && linhas[k - 1].t && linhas[k - 1].t.length <= 26 && /(,|\b(o|a|do|da|de|dos|das|e))$/i.test(linhas[k - 1].t) ) { nome = linhas[k - 1].t + ' ' + nome; ini = k - 1; } } }
    else if (j >= 0 && /\sND\s*\d+(\/\d+)?\s*$/.test(linhas[j].t)) { const m = /^(.*?)\s+ND\s*(\d+(\/\d+)?)\s*$/.exec(linhas[j].t); nd = m[2]; nome = m[1]; ini = j; if (j > 0 && linhas[j - 1].t && linhas[j - 1].t.length <= 26 && !FIM.test(linhas[j - 1].t)) { nome = linhas[j - 1].t + ' ' + nome; ini = j - 1; } }
    else if (j >= 0) { nome = linhas[j].t; ini = j; }
    /* já consumido pela etapa anterior? (nome vira texto solto) */
    /* corpo */
    const corpo = [L.t]; let k = i + 1, viuFor = false, fim = i;
    for (; k < linhas.length && corpo.length < 90; k++) {
      const t = linhas[k].t;
      if (!t) {
        if (!viuFor) continue;
        let n = k + 1; while (n < linhas.length && !linhas[n].t) n++;
        if (n < linhas.length && /^(Perícias|Equipamento|Tesouro|Parceiro)\b/.test(linhas[n].t)) continue;
        break;
      }
      if (TIPO.test(t) && viuFor) break;
      if (/^For [–\-−]?\d+, Des/.test(t)) viuFor = true;
      corpo.push(t); fim = k;
    }
    itens.push({ tipo: 'sb', ini, fim, nome, nd, l: corpo, pg: linhas[Math.max(ini, 0)].pg });
    i = fim; continue;
  }
}
/* marca as linhas ocupadas por fichas e monta a sequência */
const dono = new Array(linhas.length).fill(-1);
itens.forEach((s, n) => { for (let q = s.ini; q <= s.fim; q++) dono[q] = n; });
const seq = []; const vistos = new Set();
for (let i = 0; i < linhas.length; i++) {
  if (dono[i] >= 0) { if (!vistos.has(dono[i])) { vistos.add(dono[i]); seq.push(itens[dono[i]]); } continue; }
  seq.push({ tipo: 'l', t: linhas[i].t, pg: linhas[i].pg, tit: linhas[i].tit });
}
/* linhas da ficha → entradas */
const entradas = ls => { const o = []; for (const t of ls) {
    const ult = o[o.length - 1];
    if (!ult || KEY.test(t) || (FIM.test(ult) && /^[A-ZÀ-Ú•…]/.test(t))) o.push(t);
    else o[o.length - 1] = (/[A-Za-zÀ-ú]-$/.test(ult) ? ult.slice(0, -1) : ult + ' ') + t;
  } return o; };

/* ---------- 3) parágrafos e títulos ---------- */
const blocos = [];                         /* {tipo:'p'|'sb', t, pg} */
{ let cur = null; let vazio = true;
  const fecha = () => { if (cur) { cur.t = cur.t.replace(/\s+/g, ' ').trim(); if (cur.t) blocos.push(cur); cur = null; } };
  for (const it of seq) {
    if (it.tipo === 'sb') { fecha(); blocos.push({ tipo: 'sb', nome: it.nome ? titulo(it.nome.replace(/\s+/g, ' ').trim()) : null, nd: it.nd, l: entradas(it.l), pg: it.pg }); vazio = true; continue; }
    if (!it.t) { fecha(); vazio = true; continue; }
    if (it.tit) { fecha(); vazio = true; }
    if (cur && /[A-Za-zÀ-ú]-$/.test(cur.t)) { cur.t = cur.t.slice(0, -1) + it.t; vazio = false; cur.n++; continue; }
    if (cur && !vazio) { cur.t += ' ' + it.t; cur.n++; continue; }
    fecha(); cur = { tipo: 'p', t: it.t, pg: it.pg, n: 1 }; vazio = false;
  }
  fecha(); }
/* emendas: letra capitular, continuação depois de coluna/página, tabelas */
const u = [];
const CORR = /^(Desafio de [A-Za-zÀ-ú’'-]+|20 Desafios|Encontro)$/;
for (let i = 0; i < blocos.length; i++) {
  const b = blocos[i], p = u[u.length - 1];
  if (b.tipo === 'p') {
    if (CORR.test(b.t) && b.n === 1) continue;                                   /* cabeçalho corrido */
    const fa = /^(.*\S)\s+(Área \d+[a-z]?)$/.exec(b.t);                                /* "Área N" que ficou grudada no fim do parágrafo anterior */
    if (fa && b.t.length > 40) { b.t = fa[1]; u.push({ ...b }); b.t = fa[2]; b.n = 1; }
    const ai = /^áreas importantes\s+(Área \d+[a-z]?.*)$/i.exec(b.t);
    if (ai) { u.push({ ...b, t: 'Áreas importantes', n: 1 }); b.t = ai[1]; b.n = 1; }
    const en = /^(Encontros no Desafio de [^\d]+?)\s+(1d\d+)$/i.exec(b.t);
    if (en) { b.t = `${en[1]} (${en[2]})`; b.n = 1; }
  }
  if (b.tipo === 'p' && p && p.tipo === 'p') {
    if (p.t.length === 1 && /^[A-ZÀ-Ú]$/.test(p.t) && /^[a-zà-ú]/.test(b.t)) { p.t += b.t; p.n += b.n; continue; }                          /* capitular */
    if (/^[a-zà-ú,;)]/.test(b.t) && !FIM.test(p.t) && p.t.length > 30 && b.pg - p.pg <= 1 && p.n >= 2) { p.t += ' ' + b.t; p.n += b.n; continue; } /* quebra falsa */
  }
  u.push(b);
}
const ehTitulo = b => b.tipo === 'p' && b.n <= 2 && b.t.length <= 48 && !FIM.test(b.t) && !/[,;]/.test(b.t) && b.t.split(' ').length <= 6 && /^[A-Za-zÀ-ú]/.test(b.t) && !/^(•|—)/.test(b.t) && !/^\d/.test(b.t);

/* ---------- 4) topos, seções e blocos ---------- */
const topos = []; let topo = null, sub = null, ultPg = null;
const novoTopo = pg => { const t = TOPO.filter(x => x[0] <= pg).pop() || TOPO[0]; if (!topo || topo.id !== t[1]) { topo = { id: t[1], n: t[2], pg: t[0], s: [] }; topos.push(topo); sub = null; } };
const novoSub = (n, pg) => { sub = { id: topo.id + '-' + (topo.s.length + 1), n, pg, b: [] }; topo.s.push(sub); ultPg = null; };
const bloco = (b, pg) => { if (!sub) novoSub(topo.id === 'ap' ? 'Índice' : 'Abertura', pg); if (pg !== ultPg) { sub.b.push(['pg', pg]); ultPg = pg; } sub.b.push(b); };
const usados = new Set(); const SUBN = SUBT.map(([pg, t, d]) => [pg, d || t, norm(t), t]);
const nivelMostrado = new Set();
const TAB = /^(\d+(-\d+)?|\d*d\d+|d%?\d*)$/i;
for (let i = 0; i < u.length; i++) {
  const b = u[i]; novoTopo(b.pg);
  if (nivelPorPg[topo.pg] && !nivelMostrado.has(topo.id)) { nivelMostrado.add(topo.id); topo.n = `${topo.n} (${nivelPorPg[topo.pg]})`; }
  if (b.tipo === 'sb') {
    if (b.nd) bloco(['nd', 'ND ' + b.nd], b.pg);
    bloco(['sb', b.nome, b.l], b.pg); continue;
  }
  const t = b.t;
  if (topo.id === 'ap') {                                   /* índice de criaturas por ND */
    if (/^APÊNDICE/i.test(t) || /^CRIATURAS POR ND$/i.test(t)) continue;
    if (/^(ND \d+(\/\d+)?|Sem ND)$/.test(t)) { bloco(['h4', t], b.pg); continue; }
    const re = /([^.]{2,60}?)\s*\.{3,}\s*(\d{1,3})/g; let m, n = 0;
    while ((m = re.exec(t))) { bloco(['li', `${m[1].trim()} — p. ${m[2]}`], b.pg); n++; }
    if (n) continue;
  }
  /* subtítulo do sumário */
  const sm = SUBN.find(([pg, , n]) => !usados.has(n + pg) && b.pg >= pg - 1 && b.pg <= pg + 2 && (norm(t) === n || norm(t).startsWith(n + ' ') || (norm(t).length > 8 && n.startsWith(norm(t)) && b.n <= 2)));
  if (sm) {
    usados.add(sm[2] + sm[0]); novoSub(sm[1], b.pg); bloco(['h3', sm[1]], b.pg);
    /* o título vem colado ao primeiro parágrafo: separa pelas palavras que formam o título */
    if (norm(t) !== sm[2] && norm(t).startsWith(sm[2] + ' ')) { const w = t.split(' '); let k = 1; while (k < w.length && norm(w.slice(0, k).join(' ')) !== sm[2]) k++;
      const resto = w.slice(k).join(' ').trim(); if (resto) bloco(['p', resto.replace(/^./, c => c.toUpperCase())], b.pg); }
    continue; }
  /* áreas dos desafios: "Área N" + nome */
  const am = /^Área (\d+[a-z]?)$/i.exec(t);
  if (am) { let nome = ''; const p = u[i + 1]; if (p && p.tipo === 'p' && ehTitulo(p) && p.pg === b.pg) { nome = titulo(p.t.replace(/^./, c => c.toLowerCase() === c ? c : c)); i++; }
    const nm = `Área ${am[1]}` + (nome ? ' — ' + nome.charAt(0).toUpperCase() + nome.slice(1) : ''); novoSub(nm, b.pg); bloco(['h3', nm], b.pg); continue; }
  if (/^npcs (&|e) criaturas$/i.test(t)) { novoSub('NPCs & Criaturas', b.pg); bloco(['h3', 'NPCs & Criaturas'], b.pg); continue; }
  if (/^áreas importantes$/i.test(t)) { bloco(['h4', 'Áreas importantes'], b.pg); continue; }
  /* tabelas: "1" + texto, "1d8" + "Encontro" */
  if (b.n === 1 && TAB.test(t) && u[i + 1] && u[i + 1].tipo === 'p') {
    const p = u[i + 1];
    if (/^(\d|1d\d|d)/i.test(t)) { bloco(['li', `${t} — ${p.t}`], b.pg); i++; continue; }
  }
  /* título em minúsculas colado ao parágrafo ("agrado aos deuses Os aventureiros…") */
  { const m = /^((?:[a-zà-ú][\wà-ú’'-]*,?\s+){1,5}[a-zà-ú][\wà-ú’'-]*)\s+([A-ZÀ-Ú][a-zà-ú].*)$/s.exec(t);
    if (m && m[1].length <= 45 && !/(^|\s)(a|o|as|os|da|de|do|das|dos|e|em|na|no|para|por|com|que|ao|um|uma|ou|se|mas|como)$/i.test(m[1]) && !/,$/.test(m[1]) && b.n >= 2) {
      bloco(['h4', titulo(m[1])], b.pg); bloco(['p', m[2]], b.pg); continue; } }
  if (/^[•]/.test(t)) { bloco(['li', t.replace(/^•\s*/, '')], b.pg); continue; }
  if (ehTitulo(b)) { bloco(['h4', titulo(t.replace(/\s+/g, ' '))], b.pg); continue; }
  bloco(['p', t], b.pg);
}
/* ---------- 5) saída ---------- */
let nb = 0, np = 0, ns = 0; for (const T of topos) for (const S of T.s) { nb += S.b.length; for (const b of S.b) { if (b[0] === 'p') np++; if (b[0] === 'sb') ns++; } }
const nusados = SUBT.filter(([pg, t]) => !usados.has(norm(t) + pg)); if (nusados.length) console.error('aviso: subtítulos não achados:', nusados.map(x => x[1]).join(', '));
const faltam = TOPO.filter(t => !topos.find(x => x.id === t[1])); if (faltam.length) console.error('aviso: blocos sem texto:', faltam.map(x => x[2]).join(', '));
const js = `/* =====================================================================
   🗿 A LIBERTAÇÃO DE VALKARIA — TEXTO COMPLETO do livro (Jornada Heroica, Tormenta20), para o Escudo do Mestre (js/valkaria.js).
   Gerado por tools/gerar-valkaria-texto.mjs a partir do texto extraído do PDF: NÃO edite à mão.
   Carregado sob demanda (ldCarregaTexto em js/valkaria.js), só quando o mestre abre um grupo ou busca.
   Blocos: ['h3'|'h4',título] · ['p',texto] · ['li',texto] · ['sb',nome,[linhas da ficha]] · ['nd','ND n'] · ['pg',página impressa].
   O texto vem da extração automática do PDF: em páginas de duas colunas ou com quadros laterais a ordem dos trechos pode sair trocada;
   confira detalhes com o livro. As fichas de criatura também estão prontas (e certas) na aba 🐉 Ameaças.
   ===================================================================== */
const LDVTXT=${JSON.stringify(topos)};
`;
fs.writeFileSync(dst, js);
console.error(`${topos.length} blocos grandes, ${topos.reduce((a, t) => a + t.s.length, 0)} seções, ${nb} blocos (${np} parágrafos, ${ns} fichas) → ${path.relative(raiz, dst)} (${(js.length / 1024) | 0} KB)`);
