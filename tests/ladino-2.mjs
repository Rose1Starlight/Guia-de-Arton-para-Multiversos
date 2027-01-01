export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Ventanista', niv: 10, pv: 12, pm: 4 }]; f.mag = []; f.ef = [];
    f.pod = ['Truques do Ofício', 'Truque de Mestre', 'Ataque Furtivo Letal'].map((n, i) => ({ n, id: 'v' + i })); renderFichas();
    const L = LAD.permitidas(f, 'Truques do Ofício'), vg = LAD.vagas(f, 'Truques do Ofício');
    const m = LAD.aprender(f, 'Truques do Ofício', L[0].n);
    const x = rolar('20d2af', 1), max = rolar('3d6af', 1, true);
    return { vg, m, regra: L.every(s => /enc|ilu/.test(s.es) && s.ci <= 3), dados: x.tot >= 21, det: x.det, max: max.tot };
  });
  ok(r.vg === 7 && r.m && r.regra, 'Truques do Ofício: ' + r.vg + ' vagas'); ok(r.dados, 'dado extra: ' + r.det); ok(r.max === 18, 'máximo: ' + r.max);
};
