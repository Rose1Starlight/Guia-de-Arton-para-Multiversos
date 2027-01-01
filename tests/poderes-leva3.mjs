/* Uso: SMOKE_EXTRA=tests/poderes-leva3.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Paladino', niv: 11, pv: 20, pm: 3 }]; f.aj.efauto = true;
    f.attr.sab.b = 4; f.pm.v = 60; f.pm.t = 0; f.pv.t = 0; f.tabp = {}; f.inv = [{ id: 'esp', n: 'Espada longa', c: 'Armas marciais', tipo: 'arma', eq: true, dano: '1d8', critA: 19, critM: 2, atq: 'luta', datr: 'for', ba: 0, bd: 0, p: 15, q: 1 }];
    window.pega = (...L) => { f.pod = L.map((n, i) => ({ ...CATALOGO.pod.find(p => p.n === n), id: 's' + i })); renderFichas() };
    pega('Espírito Animal', 'Arma Juramentada', 'Arma Sacramentada', 'Sentença Dobrada', 'Julgamento Divino: Zelo');
    window.antes = derive(f).atq.find(w => w.id === 'esp');
  });
  const ev = fn => page.evaluate(fn);
  ok(await ev(() => { const f = cur(); PEXT.porDivina(f, 'Arma Juramentada', 'esp', 'Cruel'); PEXT.porDivina(f, 'Arma Sacramentada', 'esp', 'Formidável'); const w = derive(f).atq.find(w => w.id === 'esp'); return w.flat === antes.flat + 3 && w.bAtq === antes.bAtq + 2 && f.inv[0].p === 15 }), 'melhoria e encanto divinos somam sem mudar o preço');
  ok(await ev(() => { const f = cur(); PEXT.tirarDivina(f, 'Arma Juramentada'); PEXT.tirarDivina(f, 'Arma Sacramentada'); const w = derive(f).atq.find(w => w.id === 'esp'); return w.flat === antes.flat && !f.inv[0].mel && !f.inv[0].enc }), 'remover desfaz');
  ok(await ev(() => { renderFichas(); const s = document.querySelector('#v-fichas [data-pexs="extra"]'); s.value = '2'; s.dispatchEvent(new Event('change', { bubbles: true })); const f = cur(), pm = f.pm.v; PEXT.usar(f, 'Espírito Animal'); return pm - f.pm.v === 4 && f.pv.t === 20 && !!document.querySelector('#v-fichas [data-pexa]') }), 'Espírito Animal com PM extra');
  ok(await ev(() => { const f = cur(); document.querySelector('#v-fichas [data-pexs2]').click(); const pm = f.pm.v + f.pm.t; PEXT.avisar(f, 'Julgamento Divino: Zelo'); return pm - f.pm.v - f.pm.t === 2 && !f.sentDobra }), 'Sentença Dobrada cobra +1');
  ok(await ev(() => { const f = cur(); pega('Jogada Decisiva'); const l = () => TABP.linhas(f, { tipo: 'teste', sk: 'inti', chave: 'i' }).some(l => l.n === 'Jogada Decisiva'); const a = l(); f.pexdia = { jd: 1 }; const b = l(); TABP.fimCena(f, true); return a && !b && l() }), 'Jogada Decisiva uma vez por dia');
  ok(await ev(() => { const f = cur(), p = CATALOGO.pod.find(p => p.t === 'classe' && p.s === 'Cavaleiro'); pega(); const a = nvBloq(f, p); pega('Paladino do Reino'); return a.includes('classe') && !nvBloq(f, p).includes('classe ') }), 'Paladino do Reino libera poder de cavaleiro');
  ok(await ev(() => { const f = cur(); pega('Abraço da Fênix'); return derive(f).rdt.fogo === 999 }), 'Abraço da Fênix');
  ok(await ev(() => Object.keys(EMG.E).filter(k => EMG.E[k].de === 'Aura de Medo').length === 1), 'efeitos de token registrados');
};
