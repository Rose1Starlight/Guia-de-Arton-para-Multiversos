export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Polimorfo', niv: 20, pv: 20, pm: 3 }]; f.pm = { v: 500, t: 0 }; f.ef = []; f.tabp = {}; f.inv = [];
    f.pod = ['Forma Selvagem', 'Cheio de Vigor'].map((n, i) => ({ n, id: 'p' + i })); renderFichas(); const a = derive(f);
    const pv = a.pvMax, def = a.def; const btn = !!document.querySelector('#v-fichas [data-dru="forma"]');
    f.pod.push({ n: 'Couraça Selvagem', id: 'c' }); renderFichas(); document.querySelector('#v-fichas [data-dru="forma"]')?.click();
    const d2 = derive(f).def; f.pod.splice(1, 1); const pv2 = derive(f).pvMax;
    f.classes[0].n = 'Ermitão'; f.pod = ['Temperado pelo Clima', 'Terreno associado: Deserto'].map((n, i) => ({ n, id: 'e' + i })); derive(f);
    return { btn, pv, pv2, def, d2, rd: f.ef.some(e => e.alvo === 'rd:fogo' && e.v === 5) };
  });
  ok(r.btn, 'Polimorfo tem o botão de Forma Selvagem'); ok(r.d2 > r.def, 'Couraça soma Defesa: ' + r.def + ' > ' + r.d2); ok(r.pv - r.pv2 === 20, 'Cheio de Vigor: ' + (r.pv - r.pv2)); ok(r.rd, 'Temperado pelo Clima');
};
