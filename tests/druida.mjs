export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Druida', niv: 20, pv: 16, pm: 4 }]; f.pm = { v: 500, t: 0 }; f.ef = []; f.tabp = {};
    f.pod = CATALOGO.pod.filter(p => p.s === 'Druida').map((p, i) => ({ ...p, id: 'd' + i })); renderFichas();
    const q = s => document.querySelector('#v-fichas ' + s);
    const n = document.querySelectorAll('#v-fichas [data-dru]').length;
    const def = derive(f).def; f.dru.bonus['Ágil|base'] = { def: 2 }; q('[data-dru="forma"]').click(); const d2 = derive(f).def;
    [...document.querySelectorAll('#v-fichas [data-dru="ativo"],#v-fichas [data-dru="uso"],#v-fichas [data-dru="ciclo"]')].map(b => [b.dataset.dru, b.dataset.n]).forEach(([k, m]) => q(`[data-dru="${k}"][data-n="${m}"]`)?.click());
    return { n, def, d2, rd: f.ef.filter(e => e.alvo === 'rd:frio').length, xama: JSON.stringify(CATALOGO.pod.find(p => p.n === 'Xamã Místico')).slice(0, 700), pmMax: derive(f).pmMax };
  });
  ok(r.n > 5, 'botões de druida: ' + r.n); ok(r.d2 === r.def + 2, 'Forma Selvagem soma Defesa'); ok(r.pmMax === 100, 'Xamã Místico: +20 PM'); ok(r.rd === 1, 'RD frio do Aspecto do Inverno');
};
