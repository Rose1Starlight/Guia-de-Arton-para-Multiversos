/* Uso: SMOKE_EXTRA=tests/poderes-extra.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Paladino', niv: 10, pv: 20, pm: 3 }]; f.aj.efauto = true;
    f.attr.sab.b = 3; f.attr.con.b = 1; f.pm.v = 50; f.mag = []; f.natural = []; f.tabp = {};
    const pega = (...L) => { f.pod = L.map((n, i) => ({ ...CATALOGO.pod.find(p => p.n === n), id: 'q' + i })); return derive(f) };
    const o = {};
    const base = pega(), esp = pega('Dom da Esperança'); o.pv = esp.pvMax - base.pvMax === 20;
    const rd = pega('Fulgor Solar', 'Habitante do Deserto').rdt; o.rd = rd.frio === 5 && rd.trevas === 5 && rd.fogo === 10;
    o.mord = pega('Mordida de Víbora').atq.some(w => w.id === 'pexvib2') && !f.natural.length;
    pega('Olhar Amedrontador', 'Dedo Verde'); o.mag = f.mag.map(m => m.n).sort().join() === 'Amedrontar,Controlar Plantas';
    pega(); o.sai = !f.mag.length;
    const arco = { id: 'a', n: 'Arco longo', sk: 'pont', dano: '1d8' }, gd = () => TABP.linhas(f, { tipo: 'dano', w: arco, chave: 'k' }).some(l => l.n === 'Golpe Divino');
    pega('Golpe Divino'); const sem = gd(); pega('Golpe Divino', 'Arquearia de Outrora'); o.arco = !sem && gd();
    const d0 = pega('Percepção Temporal', 'Despertar do Gigante').def; PEXT.usar(f, 'Percepção Temporal'); PEXT.usar(f, 'Despertar do Gigante');
    const D = derive(f); o.ativa = D.def === d0 + 3 && D.atr.for === num(f.attr.for.b) + num(f.attr.for.r) + 1 && recDisp(f.pm) === 44;
    TABP.fimCena(f); o.fim = derive(f).def === d0;
    pega(...Object.keys(PEXT.ATIVOS)); renderFichas(); Object.keys(PEXT.ATIVOS).forEach(n => PEXT.usar(f, n));
    o.todos = document.querySelectorAll('#v-fichas [data-pex]').length === 9 && f.pv.t > 0;
    return o;
  });
  for (const [k, v] of Object.entries(r)) ok(v, k);
};
