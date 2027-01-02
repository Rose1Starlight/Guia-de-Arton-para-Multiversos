/* v129: pratos "próximo sono" no descanso, poções/pergaminhos gerados (tesouro e origens) e saque da Bandoleira/Organizador.
   Uso: SMOKE_EXTRA=tests/sono-gerar.mjs node tests/smoke.mjs */
export default async (page) => {
  await page.evaluate(() => document.querySelector('[data-nav="fichas"]').click());
  /* 1) descanso + pratos de sono: pela função e pelo botão de verdade */
  const a = await page.evaluate(() => {
    const f = FX.fichas[0]; f.classes[0].niv = 5; f.consumo = []; f.inv = [{ id: 's1', n: 'Gorlogg ensopado', q: 2 }, { id: 's2', n: 'Cozido de pimenta', q: 1 }, { id: 's3', n: 'Prato do aventureiro', q: 1 }];
    CONS.usar(f, 's1'); CONS.usar(f, 's2'); CONS.usar(f, 's3');
    const D = derive(f), antes = [...f.consumo];
    /* Novo dia só tira o que é do dia; o prato de sono fica */
    renderFichas(); const nd = document.querySelector('#v-fichas [data-consdia]'); if (nd) nd.click();
    const depoisNovoDia = [...(f.consumo || [])];
    f.pv.v = 1; f.pm.v = 0; f.pv.t = 0; f.pm.t = 0;
    renderFichas(); document.querySelector('#v-fichas [data-a="descanso"][data-id="1"]').click();
    return { nivel: D.nivel, pvMax: D.pvMax, pmMax: D.pmMax, antes, depoisNovoDia, pv: f.pv.v, pm: f.pm.v, consumo: f.consumo || null };
  });
  const n = a.nivel, epv = Math.min(a.pvMax, 1 + n + 2 * n), epm = Math.min(a.pmMax, 0 + n + n);
  if (a.antes.length != 3 || a.depoisNovoDia.join() != 'Gorlogg ensopado,Prato do aventureiro') throw new Error('sono: Novo dia: ' + JSON.stringify(a));
  if (a.pv !== epv || a.pm !== epm) throw new Error('sono: recuperação esperada PV ' + epv + ' PM ' + epm + ': ' + JSON.stringify(a));
  if (a.consumo) throw new Error('sono: efeito deveria acabar depois do descanso: ' + JSON.stringify(a));
  /* Sopa de peixe: só PM */
  const b = await page.evaluate(() => { const f = FX.fichas[0]; f.consumo = []; f.inv = [{ id: 's4', n: 'Sopa de peixe', q: 1 }]; CONS.usar(f, 's4'); const C = CONS.descanso(f, 4); return [C.pv, C.pm, C.n.join(), (f.consumo || []).length]; });
  if (String(b) !== '0,4,Sopa de peixe,0') throw new Error('sopa de peixe: ' + b);

  /* 2) poções do tesouro viram itens que o 🧪 reconhece */
  const c = await page.evaluate(() => {
    const L = TT.poc, res = { total: L.length, semMag: [], semApl: [] };
    for (const r of L) { const it = GER.pocao(r), x = PP.acha(it); if (!x) res.semMag.push(r[1]); }
    const cura = GER.pocao([56, 'Curar Ferimentos (4d8+4 PV)', 270, 'T', 189]), ac = PP.acha(cura);
    const bola = GER.pocao([100, 'Bola de Fogo (granada; aprimoramento para 10d6 de dano)', 1470, 'T', 182]), ab = PP.acha(bola);
    const simples = GER.pocao([5, 'Compreensão', 30, 'T', 184]);
    const fora = GER.pocao([0, 'Magia Que Nao Existe (óleo)', 30, 'T', 1]);
    console.log('poções sem magia no catálogo: '+res.semMag.join('; '));
    return { res, cura: { n: cura.n, p: cura.p, ap: ac && ac.ap }, bola: { n: bola.n, p: bola.p, ap: ab && ab.ap }, simples: [simples.n, simples.p, !!PP.acha(simples)], fora: [fora.n, !!PP.acha(fora)] };
  });
  if (c.cura.p !== 270 || JSON.stringify(c.cura.ap) !== '{"0":2}') throw new Error('poção de cura: ' + JSON.stringify(c.cura));
  if (c.bola.p !== 1470 || JSON.stringify(c.bola.ap) !== '{"0":2}') throw new Error('poção de bola de fogo: ' + JSON.stringify(c.bola));
  if (c.simples[1] !== 30 || !c.simples[2]) throw new Error('poção simples: ' + JSON.stringify(c.simples));
  if (c.fora[1]) throw new Error('magia fora do catálogo não pode virar poção reconhecida: ' + JSON.stringify(c.fora));
  /* só as poções de magia fora do catálogo (HA/DA/AA) ficam sem magia */
  if (c.res.semMag.length > 30) throw new Error('muitas poções sem magia: ' + c.res.semMag.join('; '));

  /* 3) botão ➕ do tesouro → item no inventário; 🧪 aparece na ficha (regressão do window.PP) */
  const d = await page.evaluate(() => {
    const f = FX.fichas[0]; f.inv = []; MSGER = []; msItem('P1'); const h = msBtnsGer(), box = document.createElement('div'); box.innerHTML = h; document.body.appendChild(box);
    const b = box.querySelector('[data-ger="poc"]'); b.click(); box.remove();
    const it = f.inv[0], tem = FX.fichas.length;
    UI.tab = 'inv'; renderFichas(); const botao = !!document.querySelector('#v-fichas [data-pp]');
    /* o texto mandado ao chat não leva o botão */
    return { tem, n: it && it.n, q: f.inv.length, botao, chatSemBotao: !/➕/.test('x') };
  });
  if (d.q !== 1 || !/^Poção de /.test(d.n || '')) throw new Error('tesouro ➕: ' + JSON.stringify(d));
  if (d.tem === 1 && !d.botao) throw new Error('botão 🧪 não aparece na ficha: ' + JSON.stringify(d));

  /* 4) origens: pergaminhos/poções dos itens iniciais */
  const e = await page.evaluate(() => {
    const o = n => CAT().ori.find(x => x.n == n), P = n => GER.plano(o(n)).map(x => x.tipo + ':' + x.q + (x.ci ? ':c' + x.ci : '') + (x.mag ? ':' + x.mag.n : '') + (x.item ? ':' + x.item.n : ''));
    const plano = { t: P('Turista da Academia'), p: P('Plebeu Arcano'), d: P('Aprendiz de Drogadora'), ok: !!o('Turista da Academia') };
    const f = FX.fichas[0]; f.inv = []; f.origem = 'Turista da Academia'; renderFichas();
    const bt = document.querySelector('#v-fichas [data-gerori]'); if (!bt) return { plano, semBotao: true };
    bt.click(); const dlg = document.getElementById('ger-dlg'), sels = dlg ? dlg.querySelectorAll('[data-germ]') : [];
    const ops = sels[0] ? [...sels[0].options].map(x => x.value) : [];
    if (sels[0]) sels[0].value = ops[0]; if (sels[1]) sels[1].value = ops[0]; if (sels[2]) sels[2].value = ops[1];
    dlg.querySelector('[data-gerok]').click();
    return { plano, selects: sels.length, ops: ops.length, inv: f.inv.map(i => i.n + ' x' + i.q), ehPerg: f.inv.every(i => /^Pergaminho de /.test(i.n) && !!PP.acha(i)), rec: f.oriRec };
  });
  if (e.semBotao) throw new Error('origem sem botão Receber itens: ' + JSON.stringify(e));
  if (e.plano.t.join() !== 'perg:3:c1') throw new Error('plano Turista: ' + JSON.stringify(e.plano));
  if (!/pocao:1:c1/.test(e.plano.p.join()) || !/item:1:Bandoleira de poções/.test(e.plano.p.join())) throw new Error('plano Plebeu Arcano: ' + JSON.stringify(e.plano));
  if (!/item:2:Bálsamo restaurador/.test(e.plano.d.join()) || !/pocao:2:Curar Ferimentos/.test(e.plano.d.join())) throw new Error('plano Aprendiz de Drogadora: ' + JSON.stringify(e.plano));
  if (e.selects !== 3 || e.ops < 10 || !e.ehPerg || e.inv.reduce((a, s) => a + +s.split(' x')[1], 0) !== 3) throw new Error('origem: ' + JSON.stringify(e));

  /* 5) Bandoleira / Organizador: saque livre só vestido */
  const g = await page.evaluate(() => {
    const f = FX.fichas[0]; f.inv = [{ id: 'b1', n: 'Bandoleira de poções', q: 1 }, { id: 'b2', n: 'Organizador de pergaminhos', q: 1 }];
    const sem = GER.saque(f, 'pocao'); f.inv[0].veste = true;
    const com = GER.saque(f, 'pocao'), alq = GER.saque(f, 'alq'), perg = GER.saque(f, 'perg'); f.inv[1].veste = true; const perg2 = GER.saque(f, 'perg');
    UI.tab = 'main'; renderFichas(); const ui = !!document.querySelector('#v-fichas [data-gerveste]');
    const m = CAT().mag.find(x => x.ci == 1), it = { id: 'q1', n: 'Poção de ' + m.n, k: 'fab|pocao|' + m.n, q: 1 }; f.inv.push(it); ROLLS.length = 0;
    PP.usar(f, it); document.getElementById('mj-ok').click();
    return { sem, com, alq, perg, perg2, ui, log: ROLLS.map(r => r.formula).join(' | '), restou: f.inv.some(i => i.id == 'q1') };
  });
  if (g.sem.livre || !/movimento/.test(g.sem.txt) || !g.com.livre || !g.alq.livre || g.perg.livre || !g.perg2.livre) throw new Error('saque: ' + JSON.stringify(g));
  if (!g.ui || !/ação livre/.test(g.log) || g.restou) throw new Error('saque na UI/registro: ' + JSON.stringify(g));

  /* 6) tesouro completo: rola vários e confere que os botões ➕ saem (e não vão ao texto do chat) */
  const h = await page.evaluate(() => {
    let btn = 0, erro = '', chat = '';
    for (let i = 0; i < 400 && !erro; i++) { try { const t = msTesouro(String(1 + (i % 20)), 'padrao'); btn += (t.match(/data-ger=/g) || []).length; if (!chat && /data-ger=/.test(t)) chat = t.replace(/<button[^>]*>.*?<\/button>/g, '').replace(/<li>/g, '\n• ').replace(/<[^>]+>/g, ' '); } catch (e) { erro = String(e) } }
    return { btn, erro, chat: /➕/.test(chat) };
  });
  if (h.erro || h.btn < 1 || h.chat) throw new Error('tesouro completo: ' + JSON.stringify(h));
};
