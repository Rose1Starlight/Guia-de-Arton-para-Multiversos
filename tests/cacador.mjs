/* Uso: SMOKE_EXTRA=tests/cacador.mjs node tests/smoke.mjs */
export default async (page, ok) => {
  const r = await page.evaluate(() => {
    const f = FX.fichas[0]; FX.ativa = f.id; f.classes = [{ n: 'Caçador', niv: 17, pv: 16, pm: 4 }];
    f.attr.sab.b = 4; f.pm = { v: 300, t: 0 }; f.tabp = {}; f.ef = []; f.inv = []; f.mag = []; f.parc = []; f.aj.efauto = true;
    const poe = L => { f.pod = L.map((n, i) => ({ ...CATALOGO.pod.find(p => p.n === n), id: 'm' + i })); renderFichas(); };
    poe([]); const pm0 = derive(f).pmMax; poe(['Elo com a Natureza']); const pm = derive(f).pmMax - pm0;
    poe([...new Set(CATALOGO.pod.filter(p => p.s === 'Caçador' || p.s === 'Seteiro').map(p => p.n))]);
    let botoes = 0;
    for (const b of [...document.querySelectorAll('#v-fichas [data-cac]')].map(x => x.dataset.cac)) { const e = document.querySelector(`#v-fichas [data-cac="${b}"]`); if (e) { e.click(); botoes++; } }
    const sem = CAC.ELO.filter(n => !CATALOGO.mag.some(m => norm(m.n) === norm(n)));
    const w = { id: 'w', n: 'Arco longo', sk: 'pont', dano: '1d8' }, linhas = TABP.linhas(f, { tipo: 'atqdano', w, chave: 'a', chaveD: 'd' }).map(l => l.n);
    return { pm, botoes, linhas, sem, mag: f.mag.map(m => m.n), comp: f.parc.some(p => p.cacA), marca: CAC.marca(f) };
  });
  ok(r.pm === 4, 'Elo com a Natureza soma Sab nos PM: ' + r.pm);
  ok(r.botoes > 15, 'botões respondem: ' + r.botoes);
  ok(r.marca === 0 && r.comp, 'Marca da Presa e companheiro');
  ok(r.sem.length === 0, 'magias do Elo Maior existem: ' + r.sem);
  ok(r.mag.includes('Caminhos da Natureza'), 'magia ensinada: ' + r.mag);
  ok(['Inimigo de (Criatura)', 'Tiro de Supressão', 'Rajada de Flechas', 'Golpe do Predador'].every(n => r.linhas.includes(n)), 'linhas novas na tabela');
};
