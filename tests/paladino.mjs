/* Uso: SMOKE_EXTRA=tests/paladino.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Paladino', niv: 20, pv: 20, pm: 3 }];
    f.attr.car.b = 4; f.pm.v = 200; f.pm.t = 0; f.pv.v = 100; f.tabp = {}; f.ef = []; f.mag = []; f.inv = [];
    const P = s => CATALOGO.pod.filter(p => p.s === s).map((p, i) => ({ ...p, id: s + i }));
    f.aj.efauto = true; const o = {}; f.pod = P('Paladino'); renderFichas(); derive(f);
    o.naoDesliga = f.pod.find(p => p.n === 'Bloqueio Divino').on !== false;
    o.botoes = document.querySelectorAll('#v-fichas [data-pal]').length >= 9;
    const d0 = derive(f).def, car = derive(f).atr.car; PAL.usar(f, 'Bloqueio Divino'); o.bloqueio = derive(f).def - d0 === 5;
    PAL.usar(f, 'Aura Sagrada'); const L = TABP.linhas(f, { tipo: 'teste', sk: 'fort', chave: 'k', nome: 'Fortitude' });
    o.aura = L.some(l => l.n === 'Aura Sagrada' && l.on && l.bonus === car);
    o.orar = PAL.aprender(f, 'Bênção') !== false && f.mag.some(m => m.pex === 'pal:Orar');
    TABP.fimCena(f); o.fim = !PAL.aura(f);
    f.classes = [{ n: 'Santo', niv: 9, pv: 20, pm: 4 }]; f.pod = P('Santo'); f.ef = []; renderFichas();
    const d1 = derive(f).def; PAL.ladainha(f, 2); o.ladainha = derive(f).def - d1 === 3;
    const w = derive(f).atq[0], l = TABP.linhas(f, { tipo: 'atq', w, chave: 'a' }).find(x => x.n === 'Ladainha de Combate');
    o.tabela = !!l && l.on && l.bonus === 3; PAL.encerrar(f); o.encerra = derive(f).def === d1;
    return o;
  });
  for (const [k, v] of Object.entries(r)) ok(v, 'paladino: ' + k);
};
