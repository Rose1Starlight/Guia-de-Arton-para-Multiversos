export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Ladino', niv: 20, pv: 12, pm: 4 }]; f.pm = { v: 300, t: 0 }; f.ef = []; f.mag = [];
    f.pod = [...Object.keys(LAD.USOS), 'Truque Mágico'].map((n, i) => ({ n, id: 'l' + i })); renderFichas();
    const B = [...document.querySelectorAll('#v-fichas [data-lad]')].map(b => b.dataset.lad);
    B.forEach(n => document.querySelector(`#v-fichas [data-lad="${n}"]`)?.click());
    return { n: B.length, gasto: 300 - f.pm.v, m: LAD.aprender(f, 'Truque Mágico', LAD.permitidas(f, 'Truque Mágico')[0].n) };
  });
  ok(r.n === 18, 'botões de ladino: ' + r.n); ok(r.gasto > 0, 'gasta PM: ' + r.gasto); ok(r.m, 'aprende truque');
};
