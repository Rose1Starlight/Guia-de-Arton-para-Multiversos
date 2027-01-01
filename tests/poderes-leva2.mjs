/* Uso: SMOKE_EXTRA=tests/poderes-leva2.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Paladino', niv: 10, pv: 20, pm: 3 }]; f.aj.efauto = true;
    f.attr.car.b = 4; f.pm.v = 99; f.pm.t = 0; f.tabp = {}; f.parc = [];
    const pega = (...L) => { f.pod = L.map((n, i) => ({ ...CATALOGO.pod.find(p => p.n === n), id: 'r' + i })); return derive(f) };
    const o = {}, nomes = [...Object.keys(PEXT.USOS), ...Object.keys(PEXT.GANHOS), 'Escudo Sagrado', 'Espírito Animal'];
    o.existem = nomes.every(n => CATALOGO.pod.some(p => p.n === n));
    pega(...nomes); renderFichas();
    o.botoes = document.querySelectorAll('#v-fichas [data-pexu]').length === Object.keys(PEXT.USOS).length;
    Object.keys(PEXT.USOS).forEach(n => PEXT.avisar(f, n)); Object.keys(PEXT.GANHOS).forEach(n => PEXT.ganhar(f, n));
    o.ganho = f.pm.t > 0;
    PEXT.usar(f, 'Escudo Sagrado'); PEXT.usar(f, 'Espírito Animal'); const D = derive(f);
    o.efeitos = D.rd >= 4 && D.atq.some(w => w.n === 'Garra espiritual'); TABP.fimCena(f); o.fim = !derive(f).atq.some(w => w.n === 'Garra espiritual');
    pega('Companheiro Celeste', 'Companheiro Silvestre', 'Égide dos Mares'); o.parc = f.parc.length === 3; renderFichas(); pega(); o.parcSai = !f.parc.length;
    pega('Conhecimento Enciclopédico'); o.sel = selDe(f.pod[0]).tp === 'per';
    return o;
  });
  for (const [k, v] of Object.entries(r)) ok(v, k);
};
