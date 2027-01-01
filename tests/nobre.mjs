/* Uso: SMOKE_EXTRA=tests/nobre.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Nobre', niv: 17, pv: 16, pm: 4 }];
    f.attr.car.b = 4; f.attr.des.b = 1; f.def.atr = 'des'; f.pm.v = 200; f.pm.t = 0; f.tabp = {}; f.ef = []; f.mag = []; f.inv = []; f.pv.t = 0;
    const P = s => CATALOGO.pod.filter(p => p.s === s).map((p, i) => ({ ...p, id: s + i }));
    const o = {}; f.pod = []; const d0 = derive(f).def, car = derive(f).atr.car, des = derive(f).atr.des;
    f.pod = P('Nobre'); o.defesa = derive(f).def - d0 === car - des; renderFichas();
    o.botoes = document.querySelectorAll('#v-fichas [data-nobu]').length >= 8;
    document.querySelector('#v-fichas [data-noba]').click(); o.clique = recDisp(f.pm) === 199;
    const x = NOB.afiadas(f, { k: 3, grito: true }); o.afiadas = x && x.tot >= 8 + car && recDisp(f.pm) === 195;
    o.vozLimpida = NOB.custo(f, 2, 1) === 1;
    const w = derive(f).atq[0], L = TABP.linhas(f, { tipo: 'teste', sk: 'dipl', chave: 'k', nome: 'Diplomacia' });
    o.tabela = ['Orgulho', 'Gritar Ordens', 'Língua de Prata'].every(n => L.some(l => l.n === n));
    f.classes = [{ n: 'Burguês', niv: 9, pv: 12, pm: 4 }]; f.pod = P('Burguês'); f.din = { tc: 0, ts: 0, to: 10, tp: 0 };
    derive(f); o.magias = ['Perdição', 'Enfeitiçar'].every(n => f.mag.some(m => m.n === n));
    NOB.monetario(f, 2); o.monetario = f.pm.t === 2 && walletC(f.din) === 800;
    f.pod = []; derive(f); o.saiMagia = !f.mag.length;
    return o;
  });
  for (const [k, v] of Object.entries(r)) ok(v, 'nobre: ' + k);
};
