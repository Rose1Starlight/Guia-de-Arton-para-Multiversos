export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Druida', niv: 15, pv: 16, pm: 4 }]; f.pm = { v: 300, t: 0 }; f.ef = []; f.mag = []; f.pod = []; f.dru = null;
    const def = derive(f).def;
    f.pod = CATALOGO.pod.filter(p => p.s === 'Druida').map((p, i) => ({ ...p, id: 'd' + i })).filter(p => /Companheiro|Segredos da|Caminho/.test(p.n)); renderFichas();
    const d2 = derive(f).def; const dado = DRUC.dano(f, 'fortão');
    const sel = document.querySelector('#v-fichas [data-druc="0|tipo"]'); sel.value = 'fortão'; sel.dispatchEvent(new Event('change', { bubbles: true }));
    const m = DRUC.aprender(f, 'Segredos da Natureza', CATALOGO.mag[0].n);
    return { def, d2, antes: dado, depois: DRUC.dano(f, 'fortão'), m };
  });
  ok(r.d2 - r.def === 4, 'guardião mestre: +' + (r.d2 - r.def)); ok(r.depois === '3d6', 'fortão mestre: ' + r.depois); ok(r.m, 'aprende magia');
};
