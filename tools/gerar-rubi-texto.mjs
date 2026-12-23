#!/usr/bin/env node
/* Converte o texto extraído do PDF de "Jornada Heroica: Coração de Rubi" (Jogo do Ano) em js/data/rubi-texto.js,
   o texto COMPLETO do livro para o Escudo do Mestre (janela ❤️‍🔥 no VTT, grupo 📜 Texto completo).
   Uso:  node tools/gerar-rubi-texto.mjs <Coracao_de_Rubi.pdf.txt> [saida.js]
   O que faz: separa as páginas, tira cabeçalhos e números de página, devolve os títulos de parte/seção (que o PDF
   joga para o fim da página) ao começo da página, junta as linhas quebradas em parágrafos, reconhece títulos,
   marcadores (•), fichas de criatura e o "ND". Saída: const RUBITXT=[{id,n,pg,s:[{id,n,pg,b:[blocos]}]}].
   Blocos: ['h3'|'h4',texto] · ['p',texto] · ['li',texto] · ['sb',nome,[linhas]] · ['nd',texto] · ['pg',número]. */
import fs from 'node:fs'; import path from 'node:path';
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [, , src, dst = path.join(raiz, 'js/data/rubi-texto.js')] = process.argv;
if (!src) { console.error('Uso: node tools/gerar-rubi-texto.mjs <Coracao_de_Rubi.pdf.txt> [saida.js]'); process.exit(1); }
const L = fs.readFileSync(src, 'utf8').replace(/\r/g, '').split('\n');

/* ---------- estrutura do livro (sumário impresso) ---------- */
const TOPO = [ /* início de cada bloco grande: página impressa */
  [2, 'intro', 'Introdução e como conduzir'], [6, 'yuvalin', 'Yuvalin'],
  [13, 'a1', 'Aventura 1: Forja de Heróis'], [29, 'a2', 'Aventura 2: O Segredo das Minas'], [47, 'a3', 'Aventura 3: Blefe Fatal'],
  [63, 'a4', 'Aventura 4: Caravana Cartesiana'], [85, 'a5', 'Aventura 5: Mentes Malignas que Planejam Destruição'],
  [105, 'a6', 'Aventura 6: Horizonte de Sangue'], [128, 'apend', 'Apêndice A: Lista de Ameaças']];
const SUBS = { /* títulos que o PDF coloca no fim da página (banner) → página onde começam */
  6: 'Yuvalin', 14: 'Parte 1: Vida de Aventureiro', 16: 'Parte 2: Trabalho Duro', 21: 'Parte 3: Grandes Poderes, Grandes Problemas', 26: 'NPCs & Novas Criaturas',
  31: 'Parte 1: Os Mineradores Perdidos', 33: 'Parte 2: Sede de Vingança', 36: 'Parte 3: As Sobras da Guerra', 39: 'Parte 4: Os Segredos de Tallaka', 42: 'NPCs & Novas Criaturas',
  48: 'Parte 1: Mão de Kobold', 52: 'Parte 2: Castelo de Barro', 56: 'Parte 3: Valha-me Nimb', 59: 'NPCs & Novas Criaturas',
  64: 'Parte 1: Amigos de Alta Estirpe', 69: 'Parte 2: Pântano, Pudim e Piratas', 73: 'Parte 3: A Chama do Rei', 76: 'Parte 4: Enterrem meu Coração nas Uivantes', 79: 'NPCs & Novas Criaturas',
  86: 'Parte 1: Os Céus de Yuvalin', 89: 'Parte 2: Salto sobre Yuvalin', 95: 'Parte 3: A.R.Q.U.E.M.I.S.', 100: 'NPCs & Novas Criaturas',
  106: 'Parte 1: Mais Perto do Sonho', 110: 'Parte 2: Dia Vermelho', 116: 'Parte 3: Fora da Realidade', 122: 'NPCs & Novas Criaturas' };
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/* ---------- 1) páginas ---------- */
const CAB = /^(Introdução|Forja de Heróis|Aventura (Um|Dois|Três|Quatro|Cinco|Seis)( \d+)?|O Segredo das Minas|Blefe Fatal|Caravana Cartesiana( \d+)?|Mentes Malignas que Planejam Destruição( \d+)?|Horizonte de Sangue|Lista de Ameaças)$/;
const chunks = []; { let cur = []; for (const l of L) { if (!l.trim()) { if (cur.length) chunks.push(cur); cur = []; } else cur.push(l); } if (cur.length) chunks.push(cur); }
const paginas = []; let ultima = 1;
for (const [i, ch0] of chunks.entries()) {
  if (i === 0) continue;                       /* sumário */
  const ch = ch0.slice(); let pg = null;
  if (CAB.test(ch[0].trim())) { const m = /\s(\d{1,3})$/.exec(ch[0].trim()); if (m && !/^(Aventura|Caravana|Mentes)/.test('') ) pg = +m[1]; ch.shift(); }
  const f = ch[ch.length - 1]; let m;
  if ((m = /^\s*(\d{1,3})\s*$/.exec(f))) { if (pg == null) pg = +m[1]; ch.pop(); }
  else if ((m = /\x02(\d{1,3})$/.exec(f))) { if (pg == null) pg = +m[1]; ch[ch.length - 1] = f.replace(/\d{1,3}$/, ''); }
  if (ch.length && CAB.test(ch[ch.length - 1].trim())) ch.pop();     /* rodapé com o nome da seção */
  if (pg == null) pg = ultima + 1;
  ultima = pg;
  paginas.push({ pg, ln: ch });
}
/* pega o título (banner) onde estiver na página e o leva para o começo */
for (const P of paginas) {
  const alvo = SUBS[P.pg]; if (!alvo) continue;
  const n = norm(alvo); let achou = false;
  for (let i = 0; i < P.ln.length && !achou; i++) {
    let acc = '';
    for (let j = i; j < Math.min(P.ln.length, i + 3); j++) {
      acc = (acc + ' ' + P.ln[j]).trim();
      const a = norm(acc);
      if (a === n) { P.ln.splice(i, j - i + 1); P.banner = alvo; achou = true; break; }
      if (!n.startsWith(a)) break;
    }
  }
  if (!achou) console.error(`aviso: título "${alvo}" não achado na p. ${P.pg}`);
}

/* ---------- 2) unidades (parágrafos e linhas) ---------- */
const KEY = /^(Iniciativa [+\-–−]\d|Defesa \d|Pontos de Vida \d|Pontos de Mana \d|Deslocamento \d|Corpo a Corpo [A-ZÀ-Ú]|À Distância [A-ZÀ-Ú]|For [–\-−]?\d+, Des|Perícias [A-ZÀ-Ú]|Equipamento [A-ZÀ-Ú]|Tesouro [A-ZÀ-Ú]|Parceiro [A-ZÀ-Ú]|ND \d+\s*$)/;
const unidades = []; /* {t, pg, n(linhas), ult, banner?} */
let cur = null, quebra = true, pendND = [];
const fecha = () => {
  if (cur) { cur.t = cur.t.replace(/\x02/g, '').replace(/\s+/g, ' ').trim(); if (cur.t) unidades.push(cur); cur = null; }
  for (const x of pendND) unidades.push(x); pendND = [];
};
/* páginas em que o PDF entrega a coluna da direita antes da da esquerda: o parágrafo termina em palavra cortada ("instru-")
   e a continuação ("ções…") vem no topo da mesma página. Leva o trecho do topo, até o primeiro título, para o fim. */
for (let i = 0; i < paginas.length; i++) {
  const P = paginas[i], ln = P.ln, ant = paginas[i - 1];
  const antAberta = ant && /(\s|\x02|-)$/.test(ant.ln[ant.ln.length - 1] || '');
  if (ln.length > 8 && /\x02$/.test(ln[ln.length - 1]) && /^[a-zà-ú]/.test(ln[0]) && !antAberta) {
    let k = 1; while (k < ln.length && (/\s$/.test(ln[k - 1]) || /^(Criaturas?|Tesouro|Recompensa)\./.test(ln[k]) || /[.!?”]\s*$/.test(ln[k - 1]) && !/^[A-ZÀ-Ú][^.!?]{2,38}$/.test(ln[k]))) k++;
    P.ln = ln.slice(k).concat(ln.slice(0, k));
  }
}
for (const P of paginas) {
  if (P.banner) { fecha(); unidades.push({ banner: P.banner, pg: P.pg }); quebra = true; }
  for (const ln of P.ln) {
    if (/^\s*\x02?\s*$/.test(ln)) continue;
    if (/^ND \d+\s*$/.test(ln.trim())) { pendND.push({ t: ln.trim(), pg: P.pg, n: 1, nd: true }); continue; }   /* etiqueta de ND (margem): não corta o parágrafo */
    const lt = ln.trim();
    const tituloIntercalado = cur && !quebra && cur.n >= 2 && !/\s$/.test(ln) && lt.length <= 40 && /^[A-ZÀ-Ú]/.test(lt) && !/[.!?:;,”…)\-]$/.test(lt) && /[a-zà-ú,]\s*$/.test(cur.ult || '') && !/^[A-ZÀ-Ú][a-zà-ú]+ (de|da|do) [A-Z]/.test('x');
    if (tituloIntercalado) { cur.aberto = true; fecha(); quebra = true; }
    const comeca = quebra || KEY.test(lt) || /^\s*•/.test(ln) || /^(Cena|Área|Evento) \d+\s*$/.test(lt);
    if (cur && !comeca) {
      if (/\x02$/.test(cur.t)) cur.t = cur.t.replace(/\x02$/, '') + ln.trimStart();
      else if (/[A-Za-zÀ-ú]-$/.test(cur.t.trimEnd()) && /^\s*-/.test(ln)) cur.t = cur.t.trimEnd() + ln.replace(/^\s*-/, '');
      else if (/[A-Za-zÀ-ú]-$/.test(cur.t.trimEnd())) cur.t = cur.t.trimEnd() + ln.trimStart();
      else cur.t += (/\s$/.test(cur.t) ? '' : ' ') + ln.trimStart();
      cur.n++;
    } else { fecha(); cur = { t: ln.trimStart(), pg: P.pg, n: 1 }; }
    quebra = (/\x02$/.test(ln.trimEnd()) || /[A-Za-zÀ-ú]-$/.test(ln.trimEnd())) ? false : !/\s$/.test(ln);
    cur.ult = ln;
  }
}
fecha();
/* quebra falsa: a linha seguinte começa em minúscula e a anterior não terminou a frase (procura para trás, por causa de quadros laterais) */
{ const o = []; for (const u of unidades) {
    let alvo = -1;
    if (!u.banner && !u.nd && /^[a-zà-ú,;)]/.test(u.t) && !KEY.test(u.t)) {
      for (let j = o.length - 1; j >= 0 && j >= o.length - 14; j--) {
        const p = o[j]; if (p.banner) break; if (p.nd) continue;
        if (j === o.length - 1 && !/[.!?:”…]$/.test(p.t) && !/^(Cena|Área|Evento) \d+$/.test(p.t)) { alvo = j; break; }
        if (p.aberto) { alvo = j; break; }                 /* parágrafo cortado por um quadro lateral */
      }
    }
    if (alvo >= 0) { const p = o[alvo]; p.t += ' ' + u.t; p.n += u.n; p.ult = u.ult; p.aberto = false; }
    else o.push(u);
  } unidades.length = 0; unidades.push(...o); }

/* ---------- 3) blocos ---------- */
const TIPO = /^[A-ZÀ-Ú][A-Za-zÀ-ú\-]*( \([^)]*\))?( [A-Za-zÀ-ú\-]+)?\s+(Minúsculo|Pequeno|Médio|Grande|Enorme|Colossal)$/;
const TIPO_NOME = /^(.{3,70}?)\s+((?:Humanoide|Monstro|Construto|Espírito|Morto-vivo|Animal|Criatura|Planta|Dragão|Humano|Lefeu)\b[^.]{0,40}?\s(?:Minúsculo|Pequeno|Médio|Grande|Enorme|Colossal))$/;
const FIM = /[.!?:;,”…)]$/;
const CABEC = /^(Cena|Área|Evento|Encontro|Local) \d+/;
const ROTULO = /^(Solicitante|Local|Descrição|Nível de Perigo|Recompensa)\b/;
const ehTitulo = u => !u.nd && u.n <= 2 && u.t.length <= 70 && !FIM.test(u.t) && !/^(•|—)/.test(u.t) && !KEY.test(u.t) && !TIPO.test(u.t) && !ROTULO.test(u.t);
const PEQ = new Set('a o as os da de do das dos e em na no nas nos para por com que sobre ao à às um uma ou sem sob até entre'.split(' '));
const titulo = t => t.split(' ').map((w, i) => /[A-ZÀ-Ú]/.test(w) || (i && PEQ.has(w)) || !/^[a-zà-ú]/.test(w) ? w : w[0].toUpperCase() + w.slice(1)).join(' ');
const topos = []; /* resultado: [{id,n,pg,s:[{id,n,pg,b:[]}]}] */
let topo = null, sub = null, sbAtual = null, ultPg = null;
const novoTopo = (pg, force) => {
  const t = TOPO.filter(x => x[0] <= pg).pop(); if (!t) return;
  if (!topo || topo.id !== t[1]) { topo = { id: t[1], n: t[2], pg: t[0], s: [] }; topos.push(topo); sub = null; }
};
const novoSub = (n, pg) => { sub = { id: topo.id + '-' + (topo.s.length + 1), n, pg, b: [] }; topo.s.push(sub); sbAtual = null; ultPg = null; };
const bloco = (b, pg) => {
  if (!sub) novoSub(topo.id === 'intro' || topo.id === 'yuvalin' || topo.id === 'apend' ? 'Texto' : 'Abertura', pg);
  if (pg !== ultPg) { sub.b.push(['pg', pg]); ultPg = pg; }
  sub.b.push(b);
};
const fechaSb = () => { sbAtual = null; };
const seq = unidades.slice();
for (let i = 0; i < seq.length; i++) {
  const u = seq[i];
  if (u.banner) { novoTopo(u.pg); if (u.banner === 'Yuvalin') { /* já é topo */ sub = null; novoSub('Texto', u.pg); } else novoSub(u.banner, u.pg); continue; }
  novoTopo(u.pg);
  if (topo && topo.s.length === 0 && TOPO.find(x => x[0] === u.pg && x[1] === topo.id) === undefined) { /* nada */ }
  const t = u.t;
  if (topo && topo.id === 'apend') {                       /* índice de ameaças: "Nome . . . . 79" */
    if (/^(Lista de Ameaças|ApÊndice a: Lista de Ameaças|Por ordem alfabética Por ordem de nd)$/i.test(t) || /^\*Ameaça é um Perigo Complexo$/i.test(t) && false) continue;
    if (/^[A-Z]$/.test(t)) bloco(['h4', t], u.pg);
    else if (/^\d{1,2}$/.test(t)) bloco(['h4', 'ND ' + t], u.pg);
    else if (/^\*/.test(t)) bloco(['p', t], u.pg);
    else bloco(['li', t.replace(/\s*(\. ){2,}\.?\s*/g, ' — p. ').replace(/\s+(\d{2,3})$/, ' — p. $1').replace(/— p\. — p\./, '— p.')], u.pg);
    continue;
  }
  /* ficha de criatura */
  const tn = !TIPO.test(t) && u.n <= 3 && TIPO_NOME.exec(t);
  if (tn && sub) { bloco(['h4', titulo(tn[1])], u.pg); seq.splice(i + 1, 0, { t: tn[2], pg: u.pg, n: 1 }); continue; }   /* "Nome Tipo Tamanho" numa linha só */
  if (TIPO.test(t) && u.n <= 3 && sub && sub.b.length) {
    /* o nome é o último título */
    let k = sub.b.length - 1; while (k >= 0 && sub.b[k][0] === 'pg') k--;
    const nome = k >= 0 && /^h[34]$/.test(sub.b[k][0]) ? sub.b.splice(k, 1)[0][1] : null;
    sbAtual = { nome, linhas: [t], viuFor: false, pg: u.pg }; bloco(['sb', nome, sbAtual.linhas], u.pg); continue;
  }
  if (sbAtual) {
    if (KEY.test(t) && !/^ND \d/.test(t)) { sbAtual.linhas.push(t); if (/^For /.test(t)) sbAtual.viuFor = true; continue; }
    if (/^ND \d+\s*$/.test(t)) { bloco(['nd', t], u.pg); continue; }
    if (!sbAtual.viuFor && !ehTitulo(u) && !TIPO.test(t)) { sbAtual.linhas.push(t); continue; }   /* habilidades entre o deslocamento e os atributos */
    fechaSb();
  }
  if (KEY.test(t) && !/^ND \d/.test(t)) { /* linhas de ficha soltas (página fora de ordem) */
    const ult = sub && sub.b[sub.b.length - 1];
    if (ult && ult[0] === 'sb' && ult[1] === null) ult[2].push(t); else bloco(['sb', null, [t]], u.pg);
    sbAtual = null; continue;
  }
  if (/^ND \d+\s*$/.test(t)) { bloco(['nd', t], u.pg); continue; }
  if (/^•/.test(t)) { bloco(['li', t.replace(/^•\s*/, '')], u.pg); continue; }
  if (/^Aventura (um|dois|três|quatro|cinco|seis)$/i.test(t)) continue;      /* rótulo da capa da aventura */
  if (/^(Solicitante|Local):?$/.test(t) && seq[i + 1] && !seq[i + 1].banner && ehTitulo(seq[i + 1])) { bloco(['p', `${t.replace(/:?$/, ':')} ${seq[i + 1].t}`], u.pg); i++; continue; }
  if (/^Aventura \w+:$/.test(t) && seq[i + 1] && !seq[i + 1].banner && ehTitulo(seq[i + 1])) { bloco(['h4', `${t} ${titulo(seq[i + 1].t)}`], u.pg); i++; continue; }
  if (ehTitulo(u)) {
    let tt = t; const prox = seq[i + 1];
    /* "Cena 1" + "Recrutamento": junta o número com o nome */
    if (CABEC.test(t) && !/[—]/.test(t) && prox && !prox.banner && ehTitulo(prox) && prox.pg === u.pg && !TIPO.test(prox.t) && !(seq[i + 2] && TIPO.test(seq[i + 2].t))) { tt = `${t} — ${prox.t}`; i++; }
    else if (CABEC.test(t) && !/[—]/.test(t) && prox && !prox.banner && ehTitulo(prox) && prox.pg === u.pg && /^[a-zà-ú]/.test(prox.t)) { tt = `${t} — ${prox.t}`; i++; }
    tt = titulo(tt);
    bloco([CABEC.test(tt) || /^(Introdução|Resumo da )/.test(tt) ? 'h3' : 'h4', tt], u.pg); continue;
  }
  bloco(['p', t], u.pg);
}
/* ---------- 4) saída ---------- */
let nb = 0, np = 0; for (const T of topos) for (const S of T.s) { nb += S.b.length; for (const b of S.b) if (b[0] === 'p') np++; }
const js = `/* =====================================================================
   ❤️‍🔥 CORAÇÃO DE RUBI — TEXTO COMPLETO do livro (Jornada Heroica, Tormenta20, versão Jogo do Ano), para o grupo 📜 Texto completo
   do Escudo do Mestre (js/rubi.js). Gerado por tools/gerar-rubi-texto.mjs a partir do texto extraído do PDF: NÃO edite à mão.
   Carregado sob demanda (rbCarregaTexto em js/rubi.js), só quando o mestre abre o grupo ou busca.
   Blocos: ['h3'|'h4',título] · ['p',texto] · ['li',texto] · ['sb',nome,[linhas da ficha]] · ['nd','ND n'] · ['pg',página impressa].
   O texto vem da extração automática do PDF: em algumas páginas de duas colunas a ordem dos trechos pode sair trocada;
   confira detalhes com o livro. As fichas de criatura também estão prontas (e certas) na aba 🐉 Ameaças.
   ===================================================================== */
const RUBITXT=${JSON.stringify(topos)};
`;
fs.writeFileSync(dst, js);
console.error(`${topos.length} blocos grandes, ${topos.reduce((a, t) => a + t.s.length, 0)} seções, ${nb} blocos (${np} parágrafos) → ${path.relative(raiz, dst)} (${(js.length / 1024) | 0} KB)`);
